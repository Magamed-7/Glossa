"""
Management command: load_glossa_content
Idempotently seeds VocabularyWord, GrammarTopic, and ContentStory from
the content/ JSON files.

Usage:
    python manage.py load_glossa_content [--path /path/to/content]

Safe to run repeatedly — uses update_or_create with natural keys.
Fails with a non-zero exit code if any source file cannot be parsed.
"""
import json
import os
import sys

from django.core.management.base import BaseCommand, CommandError

from content.models import VocabularyWord, GrammarTopic, ContentStory


class Command(BaseCommand):
    help = 'Idempotently seed course content from JSON files in the content/ directory'

    def add_arguments(self, parser):
        repo_root = os.path.join(
            os.path.dirname(__file__), '..', '..', '..', '..', '..', 'content'
        )
        parser.add_argument(
            '--path',
            default=os.path.abspath(repo_root),
            help='Path to the content/ directory (default: repo root /content)',
        )

    def handle(self, *args, **options):
        base = options['path']
        self.stdout.write(f'Loading content from: {base}')

        # ── 1. Parse all source files up front ──────────────────────────────
        files = {
            'vocab': os.path.join(base, 'Vocabluary', 'vocab_extract.json'),
            'grammar_en': os.path.join(base, 'Grammar', 'grammar_extract_en.json'),
            'grammar_ru': os.path.join(base, 'Grammar', 'grammar_extract_ru.json'),
            'grammar_tg': os.path.join(base, 'Grammar', 'grammar_extract_tg.json'),
            'stories_en': os.path.join(base, 'Stories', 'stories_en.json'),
            'stories_ru': os.path.join(base, 'Stories', 'stories_ru.json'),
            'stories_tg': os.path.join(base, 'Stories', 'stories_tg.json'),
        }

        data = {}
        for key, path in files.items():
            if not os.path.exists(path):
                raise CommandError(f'Source file not found: {path}')
            try:
                with open(path, 'r', encoding='utf-8') as f:
                    data[key] = json.load(f)
            except json.JSONDecodeError as e:
                raise CommandError(f'JSON parse error in {path}: {e}')

        self.stdout.write(self.style.SUCCESS('All 7 JSON files parsed successfully.'))

        # ── 2. Vocabulary ────────────────────────────────────────────────────
        v_created = v_updated = 0
        for item in data['vocab']:
            raw_pos = (item.get('part_of_speech') or 'other').lower()
            allowed = {'noun', 'verb', 'adjective', 'adverb', 'phrase', 'other'}
            pos = raw_pos if raw_pos in allowed else 'other'

            _, created = VocabularyWord.objects.update_or_create(
                unit=item['unit'],
                word=item['word'],
                defaults={
                    'part_of_speech': pos,
                    'example_en': item.get('example_en') or None,
                    'cefr_level': 'A1',
                },
            )
            if created:
                v_created += 1
            else:
                v_updated += 1

        self.stdout.write(
            f'VocabularyWord  — created: {v_created}, updated: {v_updated}'
        )

        # ── 3. Grammar Topics ────────────────────────────────────────────────
        g_created = g_updated = 0
        locale_map = {
            'en': data['grammar_en'],
            'ru': data['grammar_ru'],
            'tg': data['grammar_tg'],
        }
        for locale, rows in locale_map.items():
            for idx, item in enumerate(rows):
                _, created = GrammarTopic.objects.update_or_create(
                    topic_index=idx,
                    locale=locale,
                    defaults={
                        'unit': item.get('unit'),
                        'cefr_level': 'A1',
                        'topic': item.get('topic', ''),
                        'rule': item.get('rule_en', ''),
                        'structure': item.get('structure', ''),
                        'examples': item.get('examples_en', []),
                        'exercise_instructions': item.get('exercise_instructions', ''),
                        'exercise_items': item.get('exercise_items', []),
                    },
                )
                if created:
                    g_created += 1
                else:
                    g_updated += 1

        self.stdout.write(
            f'GrammarTopic    — created: {g_created}, updated: {g_updated}'
        )

        # ── 4. Stories ───────────────────────────────────────────────────────
        s_created = s_updated = 0
        story_locale_map = {
            'en': data['stories_en'],
            'ru': data['stories_ru'],
            'tg': data['stories_tg'],
        }
        for locale, rows in story_locale_map.items():
            for idx, item in enumerate(rows):
                _, created = ContentStory.objects.update_or_create(
                    book_unit=item.get('book_unit', ''),
                    json_unit_source=item.get('json_unit_source', 0),
                    locale=locale,
                    title=item.get('title', ''),
                    defaults={
                        'story_index': idx,
                        'grammar_topic': item.get('grammar_topic', ''),
                        'cefr_level': item.get('cefr_level', 'A1'),
                        'genre': item.get('genre', ''),
                        'body': item.get('body', ''),
                        'words_used': item.get('words_used', []),
                        'extra_a2_words': item.get('extra_a2_words', []),
                        'extra_a2_reason': item.get('extra_a2_reason') or None,
                    },
                )
                if created:
                    s_created += 1
                else:
                    s_updated += 1

        self.stdout.write(
            f'ContentStory    — created: {s_created}, updated: {s_updated}'
        )

        # ── 5. Summary ───────────────────────────────────────────────────────
        total_vocab = VocabularyWord.objects.count()
        total_grammar = GrammarTopic.objects.count()
        total_stories = ContentStory.objects.count()

        self.stdout.write(self.style.SUCCESS(
            f'\nDatabase totals after load:\n'
            f'  VocabularyWord : {total_vocab} rows  (expected 523)\n'
            f'  GrammarTopic   : {total_grammar} rows  (expected 69 = 23 × 3)\n'
            f'  ContentStory   : {total_stories} rows  (expected 180 = 60 × 3)\n'
        ))

        # Warn if counts don't match expectations
        warnings = []
        if total_vocab != 523:
            warnings.append(f'VocabularyWord count is {total_vocab}, expected 523')
        if total_grammar != 69:
            warnings.append(f'GrammarTopic count is {total_grammar}, expected 69')
        if total_stories != 180:
            warnings.append(f'ContentStory count is {total_stories}, expected 180')

        for w in warnings:
            self.stdout.write(self.style.WARNING(f'WARNING: {w}'))

        if warnings:
            sys.exit(1)
