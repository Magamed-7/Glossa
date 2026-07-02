from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import VocabularyWord, GrammarTopic, ContentStory
from .serializers import VocabularyWordSerializer, GrammarTopicSerializer, ContentStorySerializer


class VocabularyListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        unit = request.query_params.get('unit')
        qs = VocabularyWord.objects.all()
        if unit:
            qs = qs.filter(unit=unit)
        return Response(VocabularyWordSerializer(qs, many=True).data)


class GrammarTopicListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        locale = request.query_params.get('locale', 'en')
        unit = request.query_params.get('unit')
        qs = GrammarTopic.objects.filter(locale=locale)
        if unit:
            qs = qs.filter(unit=unit)
        return Response(GrammarTopicSerializer(qs, many=True).data)


class ContentStoryListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        locale = request.query_params.get('locale', 'en')
        unit = request.query_params.get('unit')
        qs = ContentStory.objects.filter(locale=locale)
        if unit:
            qs = qs.filter(json_unit_source=unit)
        return Response(ContentStorySerializer(qs, many=True).data)
