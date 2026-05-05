from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # Profile
    path('profile/', views.ProfileView.as_view(), name='profile'),
    path('users/<int:id>/', views.UserPublicProfileView.as_view(), name='user-public'),
    path('users/search/', views.search_users, name='user-search'),
    # Friends
    path('friends/', views.friends_list, name='friends-list'),
    path('friends/<int:user_id>/add/', views.add_friend, name='friend-add'),
    path('friends/<int:user_id>/remove/', views.remove_friend, name='friend-remove'),
]
