from django.db import migrations


def promote_superusers_to_platform_managers(apps, schema_editor):
    User = apps.get_model("users", "User")
    User.objects.filter(is_superuser=True).update(user_type="admin")


class Migration(migrations.Migration):
    dependencies = [("users", "0001_initial")]

    operations = [
        migrations.RunPython(
            promote_superusers_to_platform_managers,
            migrations.RunPython.noop,
        ),
    ]
