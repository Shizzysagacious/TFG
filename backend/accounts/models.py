from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Extended user model for TFG."""
    avatar = models.URLField(max_length=500, blank=True, default='')
    bio = models.TextField(max_length=300, blank=True, default='')
    games_played = models.PositiveIntegerField(default=0)
    high_score = models.PositiveIntegerField(default=0)
    total_likes_given = models.PositiveIntegerField(default=0)

    # Friends (symmetrical many-to-many)
    friends = models.ManyToManyField('self', symmetrical=True, blank=True)

    class Meta:
        ordering = ['-date_joined']

    def __str__(self):
        return self.username
