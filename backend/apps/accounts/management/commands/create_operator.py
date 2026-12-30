from django.core.management.base import BaseCommand, CommandError

from apps.accounts.models import User


class Command(BaseCommand):
    help = "Create a CIVA operator account (internal staff)."

    def add_arguments(self, parser):
        parser.add_argument("--email", required=True)
        parser.add_argument("--password", required=True)
        parser.add_argument("--name", default="CIVA Operator")
        parser.add_argument("--phone", default="")

    def handle(self, *args, **options):
        email = options["email"].strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise CommandError("A user with this email already exists.")
        user = User.objects.create_user(
            email=email,
            password=options["password"],
            full_name=options["name"],
            phone=options["phone"],
            role=User.Role.OPERATOR,
            is_staff=True,
        )
        self.stdout.write(self.style.SUCCESS(f"Created operator {user.email}"))
