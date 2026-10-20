import sqlite3

conn = sqlite3.connect('backend/laravel/database/database.sqlite')
cursor = conn.cursor()
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print('Tables:', [t[0] for t in tables])

if any('products' in t[0] for t in tables):
    cursor.execute("SELECT id, name, slug FROM products;")
    for row in cursor.fetchall():
        print(row)
