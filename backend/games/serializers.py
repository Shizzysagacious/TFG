from rest_framework import serializers
from .models import Game, GameLike, GamePlay


class GameSerializer(serializers.ModelSerializer):
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = Game
        fields = (
            'id', 'title', 'slug', 'description', 'thumbnail',
            'category', 'like_count', 'play_count', 'share_count',
            'color', 'is_liked', 'created_at',
        )

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return GameLike.objects.filter(user=request.user, game=obj).exists()
        return False


class GamePlaySerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(source='game.title', read_only=True)

    class Meta:
        model = GamePlay
        fields = ('id', 'game', 'game_title', 'score', 'played_at')
        read_only_fields = ('id', 'played_at')
