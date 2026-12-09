from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("users", "0003_user_church_user_zone"),
    ]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="user_type",
            field=models.CharField(
                choices=[
                    ("regular", "Regular"),
                    ("agent", "Agent"),
                    ("admin", "Admin"),
                    ("merchant", "Merchant"),
                ],
                default="regular",
                max_length=20,
            ),
        ),
    ]
