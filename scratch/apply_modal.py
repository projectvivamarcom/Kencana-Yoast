with open('frontend/admin/src/pages/Socmed/SocmedEndorsements.vue', 'r', encoding='utf-8') as f:
    lines = f.readlines()

start_idx = None
end_idx = None
for i, line in enumerate(lines):
    if 'MODAL: DOKUMEN RESMI SOW & MOU (PREVIEW' in line:
        start_idx = i - 1
    if start_idx is not None and 'MODAL: UPLOAD SIGNED DOCUMENT FILE' in line:
        end_idx = i - 1
        break

print(f"Replacing lines {start_idx} to {end_idx}")

with open('scratch/modal_replacement.vue.part', 'r', encoding='utf-8') as f:
    replacement = f.read()

new_lines = lines[:start_idx] + [replacement + '\n\n'] + lines[end_idx:]

with open('frontend/admin/src/pages/Socmed/SocmedEndorsements.vue', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)

print("Replacement complete! File updated.")
