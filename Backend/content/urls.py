from django.urls import path
from .views import VocabularyListView, GrammarTopicListView, ContentStoryListView

app_name = 'content'

urlpatterns = [
    path('vocabulary/', VocabularyListView.as_view(), name='vocabulary'),
    path('grammar/', GrammarTopicListView.as_view(), name='grammar-topics'),
    path('stories/', ContentStoryListView.as_view(), name='content-stories'),
]
