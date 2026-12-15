import os
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

import django
django.setup()

import inspect
from accounts.models import User

print("USER MANAGER:")
print(inspect.getsource(type(User.objects).create_user))
