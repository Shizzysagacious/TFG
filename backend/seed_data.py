"""
Seed script to populate the database with 10 playable games.
Run: python manage.py shell < seed_data.py
"""

import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'tfg_backend.settings')

import django
django.setup()

from games.models import Game

GAMES = [
    {
        'title': 'Snake',
        'slug': 'snake',
        'description': 'Classic snake — eat food, grow longer, avoid walls and yourself!',
        'category': 'arcade',
        'color': '#00B894',
    },
    {
        'title': '2048',
        'slug': 'twenty48',
        'description': 'Slide numbered tiles and merge them to reach 2048!',
        'category': 'puzzle',
        'color': '#FDCB6E',
    },
    {
        'title': 'Flappy Bird',
        'slug': 'flappy',
        'description': 'Tap to fly through the gaps. How far can you go?',
        'category': 'arcade',
        'color': '#74B9FF',
    },
    {
        'title': 'Memory Match',
        'slug': 'memory',
        'description': 'Flip cards and find matching pairs before time runs out.',
        'category': 'puzzle',
        'color': '#A29BFE',
    },
    {
        'title': 'Whack-a-Mole',
        'slug': 'whack',
        'description': 'Tap the moles as they pop up! Speed and reflexes required.',
        'category': 'action',
        'color': '#E17055',
    },
    {
        'title': 'Tic Tac Toe',
        'slug': 'tictactoe',
        'description': 'The classic X vs O. Play against a smart AI opponent.',
        'category': 'strategy',
        'color': '#6C5CE7',
    },
    {
        'title': 'Brick Breaker',
        'slug': 'breakout',
        'description': 'Bounce the ball and smash all the bricks!',
        'category': 'arcade',
        'color': '#FD79A8',
    },
    {
        'title': 'Color Tap',
        'slug': 'colortap',
        'description': 'Tap only the matching colors. One mistake and it\'s over!',
        'category': 'casual',
        'color': '#00CEC9',
    },
    {
        'title': 'Dodge',
        'slug': 'dodge',
        'description': 'Dodge falling obstacles for as long as you can survive.',
        'category': 'action',
        'color': '#FF7675',
    },
    {
        'title': 'Math Rush',
        'slug': 'mathrush',
        'description': 'Solve quick math problems before time runs out!',
        'category': 'puzzle',
        'color': '#55EFC4',
    },
]


def seed():
    created_count = 0
    for game_data in GAMES:
        obj, created = Game.objects.get_or_create(
            slug=game_data['slug'],
            defaults=game_data,
        )
        if created:
            print(f'  + Created: {obj.title}')
            created_count += 1
        else:
            print(f'  = Exists: {obj.title}')
    print(f'\nDone! Created {created_count} new games. Total: {Game.objects.count()}')


seed()
