from django.db import models
import uuid


CEFR_CHOICES = [
    ('A1', 'A1'), ('A2', 'A2'),
    ('B1', 'B1'), ('B2', 'B2'),
    ('C1', 'C1'), ('C2', 'C2'),
]

LOCALE_CHOICES = [
    ('en', 'English'),
    ('ru', 'Русский'),
    ('tg', 'Тоҷикӣ'),
]

POS_CHOICES = [
    ('noun', 'Noun'),
    ('verb', 'Verb'),
    ('adjective', 'Adjective'),
    ('adverb', 'Adverb'),
    ('phrase', 'Phrase'),
    ('other', 'Other'),
]


class VocabularyWord(models.Model):
    """A single vocabulary item from vocab_extract.json."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    unit = models.PositiveSmallIntegerField()
    word = models.CharField(max_length=200)
    part_of_speech = models.CharField(max_length=20, choices=POS_CHOICES, default='other')
    example_en = models.TextField(blank=True, null=True)
    cefr_level = models.CharField(max_length=2, choices=CEFR_CHOICES, default='A1')

    class Meta:
        db_table = 'content_vocabulary_words'
        verbose_name = 'Vocabulary Word'
        verbose_name_plural = 'Vocabulary Words'
        unique_together = ('unit', 'word')
        ordering = ['unit', 'word']

    def __str__(self):
        return f'[Unit {self.unit}] {self.word}'


class GrammarTopic(models.Model):
    """
    One grammar topic in one locale.
    Schema: one row per (topic_index, locale) — same 23 topics × 3 locales = 69 rows.
    The `topic_index` (0-based) is used as the natural key together with `locale`.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    topic_index = models.PositiveSmallIntegerField(help_text='0-based index matching position in grammar_extract_*.json')
    unit = models.PositiveSmallIntegerField(null=True, blank=True)
    locale = models.CharField(max_length=5, choices=LOCALE_CHOICES)
    cefr_level = models.CharField(max_length=2, choices=CEFR_CHOICES, default='A1')

    topic = models.CharField(max_length=300)
    rule = models.TextField()
    structure = models.TextField(blank=True, default='')
    examples = models.JSONField(default=list)
    exercise_instructions = models.TextField(blank=True, null=True, default='')
    exercise_items = models.JSONField(default=list, blank=True)

    class Meta:
        db_table = 'content_grammar_topics'
        verbose_name = 'Grammar Topic'
        verbose_name_plural = 'Grammar Topics'
        unique_together = ('topic_index', 'locale')
        ordering = ['topic_index', 'locale']

    def __str__(self):
        return f'[{self.locale.upper()} / Unit {self.unit}] {self.topic[:60]}'


class ContentStory(models.Model):
    """
    A story from stories_{locale}.json.  One row per (book_unit, json_unit_source, locale, title).
    The 60 stories × 3 locales = 180 rows.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    locale = models.CharField(max_length=5, choices=LOCALE_CHOICES)
    story_index = models.PositiveSmallIntegerField(help_text='0-based index in stories_*.json array, used for matching across locales')

    book_unit = models.CharField(max_length=200)
    json_unit_source = models.PositiveSmallIntegerField()
    grammar_topic = models.CharField(max_length=300, blank=True, default='')
    cefr_level = models.CharField(max_length=2, choices=CEFR_CHOICES, default='A1')
    genre = models.CharField(max_length=100, blank=True, default='')
    title = models.CharField(max_length=300)
    body = models.TextField()
    words_used = models.JSONField(default=list)
    extra_a2_words = models.JSONField(default=list)
    extra_a2_reason = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'content_stories'
        verbose_name = 'Content Story'
        verbose_name_plural = 'Content Stories'
        unique_together = ('book_unit', 'json_unit_source', 'locale', 'title')
        ordering = ['json_unit_source', 'story_index', 'locale']

    def __str__(self):
        return f'[{self.locale.upper()} / Unit {self.json_unit_source}] {self.title}'
