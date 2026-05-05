from django.contrib import admin
from django.contrib.auth import get_user_model

User = get_user_model()


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('username', 'email', 'games_played', 'high_score', 'date_joined')
    search_fields = ('username', 'email')
    list_filter = ('date_joined',)
