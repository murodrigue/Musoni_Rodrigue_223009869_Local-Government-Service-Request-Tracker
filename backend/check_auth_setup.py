import os
import importlib.util
from dotenv import dotenv_values

print("SUPABASE LIBRARIES")
for package in ["supabase", "jwt", "requests"]:
    print(f"{package}: {'Installed' if importlib.util.find_spec(package) else 'Not installed'}")

print("\nSUPABASE ENVIRONMENT VARIABLE NAMES")
values = dotenv_values(".env")

for key in values:
    if "SUPABASE" in key.upper():
        print(key)
