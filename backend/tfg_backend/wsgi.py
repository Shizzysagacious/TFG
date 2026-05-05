"""WSGI config for TFG backend (PythonAnywhere compatible)."""
import os
from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tfg_backend.settings')
application = get_wsgi_application()
