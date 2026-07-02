from rest_framework import serializers
from .models import VocabularyWord, GrammarTopic, ContentStory


class VocabularyWordSerializer(serializers.ModelSerializer):
    class Meta:
        model = VocabularyWord
        fields = ['id', 'unit', 'word', 'part_of_speech', 'example_en', 'cefr_level']


class GrammarTopicSerializer(serializers.ModelSerializer):
    class Meta:
        model = GrammarTopic
        fields = [
            'id', 'topic_index', 'unit', 'locale', 'cefr_level',
            'topic', 'rule', 'structure', 'examples',
            'exercise_instructions', 'exercise_items',
        ]


class ContentStorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ContentStory
        fields = [
            'id', 'locale', 'story_index', 'book_unit', 'json_unit_source',
            'grammar_topic', 'cefr_level', 'genre', 'title', 'body',
            'words_used', 'extra_a2_words', 'extra_a2_reason',
        ]
