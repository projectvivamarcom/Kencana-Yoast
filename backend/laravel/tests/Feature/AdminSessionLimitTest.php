<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminSessionLimitTest extends TestCase
{
    use RefreshDatabase;

    private function createStaffUser(): User
    {
        $role = Role::firstOrCreate(
            ['name' => 'admin'],
            ['label' => 'Admin', 'description' => 'Administrator']
        );

        $user = User::create([
            'name' => 'Staff Tester',
            'username' => 'staff.tester',
            'email' => 'staff.tester@example.com',
            'password' => Hash::make('password123'),
        ]);

        $user->roles()->sync([$role->id]);

        return $user;
    }

    private function loginAdmin(string $email = 'staff.tester@example.com'): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ]);

        $response->assertStatus(200);

        return $response->json('token');
    }

    public function test_admin_can_stay_logged_in_on_up_to_three_devices(): void
    {
        $user = $this->createStaffUser();

        $token1 = $this->loginAdmin();
        $token2 = $this->loginAdmin();
        $token3 = $this->loginAdmin();

        $this->assertCount(3, $user->tokens()->get());

        $this->withHeaders(['Authorization' => 'Bearer ' . $token1])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(200);

        $this->withHeaders(['Authorization' => 'Bearer ' . $token2])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(200);

        $this->withHeaders(['Authorization' => 'Bearer ' . $token3])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(200);
    }

    public function test_fourth_login_evicts_oldest_session_and_keeps_three_active(): void
    {
        $user = $this->createStaffUser();

        $token1 = $this->loginAdmin();
        $token2 = $this->loginAdmin();
        $token3 = $this->loginAdmin();
        $token4 = $this->loginAdmin();

        $this->assertCount(3, $user->tokens()->get());

        // Refresh auth guard between requests in the same test process
        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token1])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(401);

        foreach ([$token2, $token3, $token4] as $activeToken) {
            $this->app['auth']->forgetGuards();
            $this->withHeaders(['Authorization' => 'Bearer ' . $activeToken])
                ->getJson('/api/v1/auth/me')
                ->assertStatus(200);
        }
    }

    public function test_fourth_login_evicts_least_recently_active_session(): void
    {
        $user = $this->createStaffUser();

        $token1 = $this->loginAdmin();
        $token2 = $this->loginAdmin();
        $token3 = $this->loginAdmin();

        $tokens = $user->tokens()->orderBy('id')->get();
        // Token 1 was active recently; Token 2 is oldest/idle; Token 3 just logged in
        $tokens[0]->forceFill([
            'created_at' => now()->subHours(3),
            'last_used_at' => now()->subMinutes(5),
        ])->save();
        $tokens[1]->forceFill([
            'created_at' => now()->subHours(2),
            'last_used_at' => null,
        ])->save();
        $tokens[2]->forceFill([
            'created_at' => now()->subMinutes(1),
            'last_used_at' => null,
        ])->save();

        $token4 = $this->loginAdmin();

        $this->assertCount(3, $user->tokens()->get());

        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token2])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(401);

        foreach ([$token1, $token3, $token4] as $activeToken) {
            $this->app['auth']->forgetGuards();
            $this->withHeaders(['Authorization' => 'Bearer ' . $activeToken])
                ->getJson('/api/v1/auth/me')
                ->assertStatus(200);
        }
    }

    public function test_logout_only_revokes_current_device_token(): void
    {
        $user = $this->createStaffUser();

        $token1 = $this->loginAdmin();
        $token2 = $this->loginAdmin();

        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token1])
            ->postJson('/api/v1/auth/logout')
            ->assertStatus(200);

        $this->assertCount(1, $user->tokens()->get());

        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token1])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(401);

        $this->app['auth']->forgetGuards();
        $this->withHeaders(['Authorization' => 'Bearer ' . $token2])
            ->getJson('/api/v1/auth/me')
            ->assertStatus(200);
    }
}
