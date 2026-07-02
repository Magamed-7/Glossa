"""
Management command: promote_pending_level_users
Promotes users whose detected_level matches --level and level_pending=True
to that active_course_level, without touching SM-2/streak data.

Usage:
    python manage.py promote_pending_level_users --level A2
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Promote users with level_pending=True and detected_level=LEVEL to active_course_level'

    def add_arguments(self, parser):
        parser.add_argument(
            '--level',
            required=True,
            choices=['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
            help='CEFR level to promote (e.g. A2)',
        )
        parser.add_argument(
            '--dry-run',
            action='store_true',
            help='Print what would happen without making changes',
        )

    def handle(self, *args, **options):
        level = options['level']
        dry_run = options['dry_run']

        candidates = User.objects.filter(
            profile__level_pending=True,
            profile__detected_level=level,
        ).select_related('profile')

        count = candidates.count()
        self.stdout.write(
            f'Found {count} user(s) with level_pending=True and detected_level={level}'
        )

        if dry_run:
            for user in candidates:
                self.stdout.write(f'  [DRY RUN] Would promote: {user.email}')
            self.stdout.write(self.style.WARNING('Dry run — no changes made.'))
            return

        promoted = 0
        for user in candidates:
            profile = user.profile
            profile.active_course_level = level
            profile.level_pending = False
            # Only save profile fields — SM-2/streak data is in learning app, untouched
            profile.save(update_fields=['active_course_level', 'level_pending', 'updated_at'])
            promoted += 1
            self.stdout.write(f'  Promoted: {user.email} → {level}')

        self.stdout.write(self.style.SUCCESS(
            f'Done. Promoted {promoted} user(s) to active_course_level={level}. '
            f'SM-2 and streak data were NOT touched.'
        ))
