from django.db import models
from django.conf import settings


class Game(models.Model):
    """A playable game in the feed."""
    CATEGORY_CHOICES = [
        ('action', 'Action'),
        ('puzzle', 'Puzzle'),
        ('arcade', 'Arcade'),
        ('strategy', 'Strategy'),
        ('adventure', 'Adventure'),
        ('casual', 'Casual'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=60, unique=True, help_text='Unique identifier mapping to frontend game component')
    description = models.TextField(blank=True, default='')
    thumbnail = models.URLField(max_length=500, blank=True, default='')
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='casual')

    # Stats
    like_count = models.PositiveIntegerField(default=0)
    play_count = models.PositiveIntegerField(default=0)
    share_count = models.PositiveIntegerField(default=0)

    # Color theme for the card background
    color = models.CharField(max_length=7, default='#6C5CE7', help_text='Hex color for card accent')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title

    @property
    def score(self):
        """Engagement score for 'Best' ranking algorithm."""
        return (self.like_count * 0.6) + (self.play_count * 0.4)


class GameLike(models.Model):
    """Tracks which user liked which game (prevents double-likes)."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='game_likes')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name='likes')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'game')

    def __str__(self):
        return f'{self.user.username} ♥ {self.game.title}'


class GamePlay(models.Model):
    """Tracks game plays per user."""
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='game_plays')
    game = models.ForeignKey(Game, on_delete=models.CASCADE, related_name='plays')
    score = models.PositiveIntegerField(default=0)
    played_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-played_at']

    def __str__(self):
        return f'{self.user.username} played {self.game.title}'
