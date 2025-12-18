from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.pagesizes import A4

def generate_health_pdf(data: dict, file_path: str):
    doc = SimpleDocTemplate(file_path, pagesize=A4)
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("Health Summary Report", styles["Title"]))
    story.append(Spacer(1, 12))

    story.append(Paragraph(f"<b>Health Score:</b> {data['score']}", styles["Normal"]))
    story.append(Spacer(1, 8))

    story.append(Paragraph("<b>AI Summary:</b>", styles["Heading2"]))
    story.append(Paragraph(data["summary"], styles["Normal"]))

    story.append(Spacer(1, 12))
    story.append(Paragraph("<b>Key Insights:</b>", styles["Heading2"]))

    for insight in data["insights"]:
        story.append(Paragraph(f"- {insight}", styles["Normal"]))

    story.append(Spacer(1, 12))
    story.append(Paragraph("<b>AI Confidence:</b>", styles["Heading2"]))
    story.append(
        Paragraph(
            f"Confidence: {data['confidence']}% | Coverage: {data['coverage']}%",
            styles["Normal"]
        )
    )

    doc.build(story)
