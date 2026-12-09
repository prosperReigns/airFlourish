from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("visas", "0008_add_agent_internal_notes_embassy_review_status")]

    operations = [
        migrations.AlterField(
            model_name="visaapplication",
            name="status",
            field=models.CharField(
                choices=[
                    ("draft", "Draft"),
                    ("incomplete", "Incomplete"),
                    ("ready_for_submission", "Ready for submission"),
                    ("ready_for_payment", "Ready for payment"),
                    ("paid", "Paid"),
                    ("submitted", "Submitted"),
                    ("under_review", "Under review"),
                    ("under_embassy_review", "Under embassy review"),
                    ("approved", "Approved"),
                    ("rejected", "Rejected"),
                ],
                default="draft",
                max_length=20,
            ),
        ),
    ]
