"""Server-owned print template. No uploaded PDF, HTML, actions, or attachments."""
from io import BytesIO
from typing import Annotated, Literal
from xml.sax.saxutils import escape

from pydantic import BaseModel, Field, StringConstraints, ConfigDict, model_validator
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether

Text = Annotated[str, StringConstraints(max_length=2000, strip_whitespace=True)]
PILLARS = {'energy':('Energy',200),'water':('Water',100),'health':('Health',200),'resilience':('Resilience',200),'carbon':('Carbon',150),'financial':('Financial',100),'community':('Community',50)}

class Score(BaseModel):
    key: Literal['energy','water','health','resilience','carbon','financial','community']
    value: int = Field(ge=0,le=200)

class Finding(BaseModel):
    label: Text
    value: Text
    status: Literal['reported','documented','review','unanswered']

class FindingGroup(BaseModel):
    name: Text
    description: Text = ''
    fields: list[Finding] = Field(default_factory=list,max_length=25)

class Recommendation(BaseModel):
    title: Text
    description: Text = Field(default='',alias='copy')
    gainPoints: int | None = Field(default=None,ge=0,le=1000)

class PrintModel(BaseModel):
    # Extra presentation helpers are ignored; the server owns labels, totals,
    # ranking, grades, page layout, metadata, and every PDF operation.
    address: Annotated[str,StringConstraints(min_length=1,max_length=500)]
    facts: Text = ''
    modelVersion: Annotated[str,StringConstraints(max_length=100)] = 'Not recorded'
    isDemo: bool = False
    scores: list[Score] = Field(min_length=7,max_length=7)
    findings: list[FindingGroup] = Field(default_factory=list,max_length=7)
    recommendations: list[Recommendation] = Field(default_factory=list,max_length=40)
    certificationNotes: list[Text] = Field(default_factory=list,max_length=40)

    @model_validator(mode='after')
    def valid_scores(self):
        if {s.key for s in self.scores} != set(PILLARS) or any(s.value>PILLARS[s.key][1] for s in self.scores):
            raise ValueError('A valid score for each pillar is required')
        return self

def create_report_pdf(model: PrintModel, kind: str) -> bytes:
    output=BytesIO()
    ink=colors.HexColor('#143E36'); teal=colors.HexColor('#15768A'); muted=colors.HexColor('#49636B'); rule=colors.HexColor('#CDDCD9')
    styles={name:ParagraphStyle(name,fontName='Helvetica-Bold' if bold else 'Helvetica',fontSize=size,leading=size*1.4,textColor=color,spaceAfter=gap)
            for name,size,bold,color,gap in [('body',10.5,False,muted,8),('small',9,False,muted,7),('title',23,True,ink,15),('heading',18,True,ink,13),('subheading',12,True,ink,8),('accent',10,True,teal,8)]}
    def p(value,style='body'):
        return Paragraph(escape(str(value)).replace('\n','<br/>'),styles[style])
    def section(title): return [Spacer(1,14),p(title,'heading')]
    score_values={s.key:s.value for s in model.scores}
    total=sum(score_values.values())
    rating=next(label for cutoff,label in [(850,'Exceptional'),(700,'High Performance'),(550,'Good / Efficient'),(400,'Code Plus'),(0,'High Risk')] if total>=cutoff)
    story=[p(model.address,'title'),p(model.facts or 'Property details not supplied','small')]
    if model.isDemo: story.append(p('Demonstration assessment','accent'))
    summary=Table([[Paragraph(str(total),ParagraphStyle('score',fontName='Helvetica-Bold',fontSize=42,leading=52,textColor=ink)),p(rating,'heading')],
                   [p('out of 1,000 points','small'),p(f'{round(total/10)}% of available VPSF points\nModel-based assessment','small')]],colWidths=[205,319])
    summary.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),colors.HexColor('#F0F6F3')),('LEFTPADDING',(0,0),(-1,-1),18),('TOPPADDING',(0,0),(-1,0),14),('BOTTOMPADDING',(0,-1),(-1,-1),12),('VALIGN',(0,0),(-1,-1),'MIDDLE')]))
    story += [Spacer(1,12),summary,*section('Pillar performance')]
    rows=[[p('Pillar','small'),p('Points earned / available','small'),p('Grade','small')]]
    for key,(label,maximum) in PILLARS.items():
        value=score_values[key];fraction=value/maximum
        grade=next(grade for cutoff,grade in [(.85,'A'),(.72,'B+'),(.6,'B'),(.45,'C'),(0,'D')] if fraction>=cutoff)
        rows.append([p(label,'subheading'),p(f'{value} / {maximum}'),p(grade,'subheading')])
    table=Table(rows,colWidths=[280,190,54],hAlign='LEFT')
    table.setStyle(TableStyle([('LINEBELOW',(0,0),(-1,-1),.5,rule),('LEFTPADDING',(0,0),(-1,-1),0),('TOPPADDING',(0,1),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),2)]))
    story += [table,Spacer(1,14),p('Based on available property details, not a certification. Market percentile, savings, and CO2 reductions have not been calculated.','small'),p(f'Scoring model: {model.modelVersion}','small')]
    if kind=='full':
        fields=[field for group in model.findings for field in group.fields]
        counts={status:sum(f.status==status for f in fields) for status in ['reported','documented','review','unanswered']}
        story += [PageBreak(),*section('Understanding this assessment'),p(f'This home earned {total} of 1,000 available VPSF points ({rating}).'),*section('How complete is the evidence?'),p(f'{counts["documented"]+counts["reported"]} of {len(fields)} key details are supported by records or homeowner answers.','subheading'),p(f'Documented: {counts["documented"]} | Homeowner-reported: {counts["reported"]} | Needs review: {counts["review"]} | Unanswered: {counts["unanswered"]}'),p('Completeness is separate from the VPSF score. More detail can raise or lower the score; choosing a deeper analysis adds no points. Unanswered details are not confirmed absences.'),*section('Recommended next steps'),p('Confirm existing features and suitability before work. Point gains use this assessment\'s scoring model and remaining pillar capacity, in the order shown. They are not guaranteed savings.')]
        if not model.recommendations: story.append(p('No tailored recommendations are available. Review missing details and regenerate the score.'))
        for rec in model.recommendations:
            block=[Spacer(1,12),p(rec.title,'subheading')]
            if rec.gainPoints is not None: block.append(p(f'Potential gain: +{rec.gainPoints} VPSF points','accent'))
            block.append(p(rec.description));story.append(KeepTogether(block))
        story += [PageBreak(),*section('Supporting findings'),p('These are the details recorded for the scored property. Evidence labels describe the source of an answer; they do not independently verify it.')]
        labels={'reported':'Homeowner-reported','documented':'Recorded evidence','review':'Needs review','unanswered':'Unanswered'}
        for group in model.findings:
            story += section(group.name)
            for field in group.fields:
                block=[p(f'{field.label}: {field.value}')]
                if field.status!='unanswered':block.append(p(labels[field.status],'small'))
                story.append(KeepTogether(block))
            if group.description:story.append(p(f'Useful evidence: {group.description}','small'))
        if model.certificationNotes:
            story += section('Certification findings')
            story += [p(note) for note in model.certificationNotes]
    def page_frame(canvas,doc):
        canvas.saveState();canvas.setFillColor(teal);canvas.setFont('Helvetica-Bold',19);canvas.drawString(44,752,'VPSF')
        canvas.setFont('Helvetica',10);canvas.setFillColor(muted);canvas.drawString(124,753,'Property performance report' if kind=='full' else 'Property scorecard')
        canvas.setStrokeColor(rule);canvas.setLineWidth(.6);canvas.line(44,739,568,739);canvas.line(44,42,568,42)
        canvas.setFont('Helvetica',8);canvas.drawString(44,25,'VPSF | Value Per Square Foot');canvas.drawRightString(568,25,f'{"Full report" if kind=="full" else "Scorecard"} | {doc.page}')
        canvas.restoreState()
    doc=SimpleDocTemplate(output,pagesize=(612,792),leftMargin=44,rightMargin=44,topMargin=76,bottomMargin=60,title=f'VPSF {"Full Report" if kind=="full" else "Scorecard"}',author='VPSF Calculator')
    doc.build(story,onFirstPage=page_frame,onLaterPages=page_frame)
    return output.getvalue()
