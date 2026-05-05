from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import RegisterSerializer, UserSerializer, UserPublicSerializer, FriendSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ — Create a new account."""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/auth/profile/ — Current user's profile."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class UserPublicProfileView(generics.RetrieveAPIView):
    """GET /api/auth/users/<id>/ — Public profile of any user."""
    queryset = User.objects.all()
    serializer_class = UserPublicSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def friends_list(request):
    """GET /api/auth/friends/ — List current user's friends."""
    friends = request.user.friends.all()
    serializer = FriendSerializer(friends, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_friend(request, user_id):
    """POST /api/auth/friends/<user_id>/add/ — Add a friend."""
    try:
        other = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
    if other == request.user:
        return Response({'detail': "You can't friend yourself."}, status=status.HTTP_400_BAD_REQUEST)
    request.user.friends.add(other)
    return Response({'detail': f'Now friends with {other.username}.'})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def remove_friend(request, user_id):
    """POST /api/auth/friends/<user_id>/remove/ — Remove a friend."""
    try:
        other = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'detail': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
    request.user.friends.remove(other)
    return Response({'detail': f'Removed {other.username} from friends.'})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def search_users(request):
    """GET /api/auth/users/search/?q=term — Search users by username."""
    q = request.query_params.get('q', '').strip()
    if len(q) < 2:
        return Response([])
    users = User.objects.filter(username__icontains=q).exclude(id=request.user.id)[:20]
    serializer = FriendSerializer(users, many=True, context={'request': request})
    return Response(serializer.data)
