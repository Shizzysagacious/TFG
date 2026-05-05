from django.urls import path
from . import views

urlpatterns = [
    path('games/feed/', views.GameFeedView.as_view(), name='game-feed'),
    path('games/<int:pk>/', views.GameDetailView.as_view(), name='game-detail'),
    path('games/<int:game_id>/like/', views.toggle_like, name='game-like'),
    path('games/<int:game_id>/share/', views.share_game, name='game-share'),
    path('games/<int:game_id>/play/', views.record_play, name='game-play'),
]
