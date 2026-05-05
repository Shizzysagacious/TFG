from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import F
from .models import Game, GameLike, GamePlay
from .serializers import GameSerializer, GamePlaySerializer


class GameFeedView(generics.ListAPIView):
    """
    GET /api/games/feed/?tab=most_liked|best
    TikTok-style game feed. Supports two sorting tabs:
      - most_liked (default): sorted by like_count DESC
      - best: sorted by engagement score (like_count*0.6 + play_count*0.4) DESC
    """
    serializer_class = GameSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        tab = self.request.query_params.get('tab', 'most_liked')
        qs = Game.objects.all()
        if tab == 'best':
            # Annotate with score and sort
            qs = qs.annotate(
                engagement_score=F('like_count') * 0.6 + F('play_count') * 0.4
            ).order_by('-engagement_score')
        else:
            qs = qs.order_by('-like_count', '-created_at')
        return qs


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_like(request, game_id):
    """POST /api/games/<id>/like/ — Toggle like on a game."""
    try:
        game = Game.objects.get(id=game_id)
    except Game.DoesNotExist:
        return Response({'detail': 'Game not found.'}, status=status.HTTP_404_NOT_FOUND)

    like, created = GameLike.objects.get_or_create(user=request.user, game=game)
    if created:
        game.like_count = F('like_count') + 1
        game.save(update_fields=['like_count'])
        game.refresh_from_db()
        request.user.total_likes_given = F('total_likes_given') + 1
        request.user.save(update_fields=['total_likes_given'])
        return Response({'liked': True, 'like_count': game.like_count})
    else:
        like.delete()
        game.like_count = F('like_count') - 1
        game.save(update_fields=['like_count'])
        game.refresh_from_db()
        request.user.total_likes_given = F('total_likes_given') - 1
        request.user.save(update_fields=['total_likes_given'])
        return Response({'liked': False, 'like_count': game.like_count})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def share_game(request, game_id):
    """POST /api/games/<id>/share/ — Increment share count."""
    try:
        game = Game.objects.get(id=game_id)
    except Game.DoesNotExist:
        return Response({'detail': 'Game not found.'}, status=status.HTTP_404_NOT_FOUND)

    game.share_count = F('share_count') + 1
    game.save(update_fields=['share_count'])
    game.refresh_from_db()
    return Response({'share_count': game.share_count})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def record_play(request, game_id):
    """POST /api/games/<id>/play/ — Record a game play with optional score."""
    try:
        game = Game.objects.get(id=game_id)
    except Game.DoesNotExist:
        return Response({'detail': 'Game not found.'}, status=status.HTTP_404_NOT_FOUND)

    score = request.data.get('score', 0)
    GamePlay.objects.create(user=request.user, game=game, score=score)

    # Update counts
    game.play_count = F('play_count') + 1
    game.save(update_fields=['play_count'])

    # Update user stats
    request.user.games_played = F('games_played') + 1
    if score > request.user.high_score:
        request.user.high_score = score
    request.user.save(update_fields=['games_played', 'high_score'])

    return Response({'recorded': True})


class GameDetailView(generics.RetrieveAPIView):
    """GET /api/games/<id>/ — Single game detail."""
    queryset = Game.objects.all()
    serializer_class = GameSerializer
    permission_classes = [permissions.IsAuthenticated]
