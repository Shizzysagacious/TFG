from django.contrib import admin
from .models import Game, GameLike, GamePlay


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'like_count', 'play_count', 'share_count', 'created_at')
    list_filter = ('category',)
    search_fields = ('title',)


@admin.register(GameLike)
class GameLikeAdmin(admin.ModelAdmin):
    list_display = ('user', 'game', 'created_at')


@admin.register(GamePlay)
class GamePlayAdmin(admin.ModelAdmin):
    list_display = ('user', 'game', 'score', 'played_at')
