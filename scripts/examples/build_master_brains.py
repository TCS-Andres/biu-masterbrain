"""Builds the two example Master Brains in public/ejemplos.

They show what a good AI writes from the page's prompt: the answers in
scripts/examples/*.json, analyzed and expanded, never invented. Both people
and the business are made up for the MasterClass.

Run from the project root:
  python3 scripts/examples/build_master_brains.py
Needs Google Chrome (headless print). No other dependencies.
"""
import base64
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FONTS = ROOT / "public" / "fonts"
OUT = ROOT / "public" / "ejemplos"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def font(name, file, weight):
    data = base64.b64encode((FONTS / file).read_bytes()).decode()
    return f"@font-face{{font-family:'{name}';font-weight:{weight};src:url(data:font/ttf;base64,{data}) format('truetype');}}"


CSS = (
    font("DM Sans", "DMSans-Regular.ttf", 400)
    + font("DM Sans", "DMSans-Bold.ttf", 700)
    + font("Quicksand", "Quicksand-Bold.ttf", 700)
    + """
@page { size: 8.5in 11in; margin: 0.6in 0.7in 0.65in;
  @bottom-left { content: "Ejemplo ficticio · Persona inventada para la MasterClass"; font-family: 'DM Sans'; font-size: 8pt; color: #8B8797; }
  @bottom-right { content: counter(page); font-family: 'DM Sans'; font-size: 8pt; color: #8B8797; }
}
@page :first { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: 'DM Sans', sans-serif; color: #1C192A; font-size: 10pt; line-height: 1.4;
       -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1, h2, h3 { font-family: 'Quicksand', sans-serif; font-weight: 700; margin: 0; }
p { margin: 0 0 0.55em; }
ul, ol { margin: 0.1em 0 0.6em; padding-left: 1.2em; }
li { margin: 0 0 0.3em; }
li::marker { color: #F28D3D; }
ol li::marker { font-weight: 700; }
strong { font-weight: 700; }

.cover { width: 8.5in; height: 11in; background: #1C192A; color: #fff; padding: 0.9in 0.85in; position: relative;
         overflow: hidden; break-after: page; }
.cover .top { display: flex; justify-content: space-between; font-size: 8.5pt; letter-spacing: 0.1em;
              text-transform: uppercase; color: #B9B5C6; }
.badge { display: inline-block; background: #F28D3D; color: #1C192A; font-weight: 700; font-size: 9pt; letter-spacing: 0.12em;
         text-transform: uppercase; padding: 6px 14px; border-radius: 999px; }
.cover .kicker { margin-top: 2.1in; color: #F28D3D; font-weight: 700; font-size: 9pt; letter-spacing: 0.2em; text-transform: uppercase; }
.cover h1 { font-size: 52pt; line-height: 1.02; margin-top: 0.12in; }
.cover .name { font-family: 'Quicksand'; font-weight: 700; color: #F28D3D; font-size: 24pt; margin-top: 0.12in; }
.cover .sub { color: #EDECF1; font-size: 12.5pt; margin-top: 0.08in; max-width: 4.6in; }
.cover .desc { color: #DAD8E2; font-size: 11pt; line-height: 1.5; max-width: 4.3in; margin-top: 0.32in; }
.cover .rule { width: 0.9in; height: 4px; background: #F28D3D; border-radius: 2px; margin-top: 0.3in; }
.cover .foot { position: absolute; left: 0.85in; bottom: 0.8in; font-size: 9pt; color: #B9B5C6; line-height: 1.5; }
.cover .foot strong { color: #fff; font-size: 10.5pt; }
.cover svg { position: absolute; right: -1.3in; bottom: -0.9in; width: 5.6in; height: 5.6in; }

.sec { margin-top: 0.26in; }
.head { break-inside: avoid; break-after: avoid; }
.sec:first-of-type { margin-top: 0; }
.num { font-family: 'Quicksand'; font-weight: 700; color: #F28D3D; font-size: 20pt; line-height: 1; }
.sec h2 { font-size: 16pt; margin-top: 0.02in; }
.bar { width: 0.55in; height: 3px; background: #F28D3D; border-radius: 2px; margin: 0.06in 0 0.1in; }
h3 { font-size: 11pt; color: #2B69D8; margin: 0.14in 0 0.05in; break-after: avoid; }
.callout { border-left: 4px solid #F28D3D; background: #F7F6FA; border-radius: 4px; padding: 9px 14px; margin: 0.06in 0 0.12in; break-inside: avoid; }
.callout .label { font-size: 8pt; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #C46A1E; margin-bottom: 3px; }
.callout p:last-child { margin-bottom: 0; }
.reading { border-left: 4px solid #2B69D8; background: #F2F6FD; border-radius: 4px; padding: 10px 14px; margin: 0.06in 0 0.12in; }
.reading .label { font-size: 8pt; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #2B69D8; margin-bottom: 3px; }
.grid2 { display: flex; gap: 0.22in; }
.grid2 > div { flex: 1; }
.tag { display: inline-block; background: #EDECF1; border-radius: 999px; padding: 2px 9px; margin: 0 4px 4px 0; font-size: 9pt; }
.tag.no { background: #FDECEC; color: #8A1F24; }
.tag.no::before { content: '\2715  '; font-weight: 700; }
.value { break-inside: avoid; border: 1px solid #EDECF1; border-radius: 6px; padding: 8px 12px; margin-bottom: 7px; }
.value p { margin: 0 0 3px; }
.ai { color: #2B69D8; font-weight: 700; }
.missing { background: #FFF6CC; border-radius: 3px; padding: 0 4px; }
.verify { border-top: 2px solid #EDECF1; margin-top: 0.3in; padding-top: 0.12in; break-inside: avoid; }
.verify h2 { font-size: 13pt; }
"""
)

ORBIT = """<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
<circle cx="200" cy="200" r="190" fill="none" stroke="#3A3650" stroke-width="1.5"/>
<circle cx="200" cy="200" r="130" fill="none" stroke="#3A3650" stroke-width="1.5"/>
<circle cx="200" cy="200" r="160" fill="none" stroke="#F28D3D" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.7"/>
<g stroke="#F28D3D" stroke-width="1" opacity="0.45"><line x1="200" y1="200" x2="200" y2="40"/><line x1="200" y1="200" x2="87" y2="87"/><line x1="200" y1="200" x2="40" y2="200"/><line x1="200" y1="200" x2="313" y2="87"/></g>
<circle cx="200" cy="200" r="48" fill="#F28D3D"/>
<g fill="#1C192A" stroke="#F28D3D" stroke-width="2.5"><circle cx="200" cy="40" r="13"/><circle cx="87" cy="87" r="13"/><circle cx="40" cy="200" r="13"/><circle cx="313" cy="87" r="13"/></g>
<circle cx="200" cy="40" r="5" fill="#F28D3D"/><circle cx="40" cy="200" r="5" fill="#F28D3D"/><circle cx="313" cy="87" r="5" fill="#FCDF09"/>
</svg>"""

RULES = """<ol>
<li>Escribe con mi voz, no con lenguaje profesional genérico.</li>
<li>Nunca inventes experiencia, credenciales, cifras, fechas ni citas. Si necesitas un dato, pregúntame.</li>
<li>Mantente siempre dentro de mis límites.</li>
<li>Cuando tengas dudas, pregúntame primero.</li>
<li>Al final de todo lo que escribas, haz una lista de las afirmaciones que debo verificar.</li>
</ol>"""


def sec(n, title, body):
    return f"<section class='sec'><div class='head'><div class='num'>{n:02d}</div><h2>{title}</h2><div class='bar'></div></div>{body}</section>"


def cover(name, sub, desc, foot):
    return f"""<div class='cover'>
<div class='top'><span>MasterClass · Aula Virtual SUJIS</span><span class='badge'>Ejemplo ficticio</span></div>
<div class='kicker'>Mi fuente de verdad para la IA</div>
<h1>Master Brain</h1>
<div class='name'>{name}</div>
<div class='sub'>{sub}</div>
<div class='rule'></div>
<p class='desc'>{desc}</p>
<div class='foot'>{foot}</div>
{ORBIT}
</div>"""


# ---------------------------------------------------------------- estudiante
ESTUDIANTE = cover(
    "Daniela",
    "Estudiante de Administración de Empresas · Redes sociales para negocios latinos de Miami",
    "Quién soy, cómo hablo, a quién ayudo y cuáles son mis límites. Lo pego al inicio de cada conversación para que la IA escriba como yo y nunca invente nada sobre mí.",
    "<strong>Versión 1 · 2 de diciembre de 2026</strong><br>Escrito con IA a partir de mis respuestas al cuestionario de la clase.<br>Daniela es una persona inventada para este ejemplo.",
) + "".join([
    sec(1, "Resumen", """
<div class='callout'><div class='label'>En un párrafo</div>
<p>Soy Daniela, estudiante de tercer año de Administración de Empresas en el sur de Florida. Ayudo a pequeños negocios latinos de Miami a contar su historia en redes sociales para que más clientes del barrio los conozcan y vuelvan. Lo que me hace distinta no es una herramienta: aprendí redes desde la caja del restaurante de mi tía, publiqué tres veces por semana durante un año sin fallar una sola semana y entendí que la gente vuelve por las personas, no por las promociones. Busco una práctica pagada en marketing digital antes de agosto de 2027.</p></div>"""),
    sec(2, "Quién soy", """
<p>Nací en Barranquilla y llegué a Miami a los 15 años. Empecé ayudando a mi tía en la caja de su restaurante en Doral y terminé manejando su Instagram: fotos, textos, un calendario semanal y respuestas a los mensajes de los clientes. Ahí vi que muchos negocios buenos no crecen porque nadie cuenta lo que hacen. Por eso estudio Administración de Empresas.</p>
<p>El momento que cambió mi forma de pensar: una clienta me escribió para decirme que fue al restaurante por un video donde mi tía explicaba la receta de su mamá. No fue por un descuento. Desde entonces sé que la gente vuelve por las personas.</p>
<p>Me mueven la familia, la fe y el servicio. Los domingos ayudo en la cocina comunitaria de mi iglesia, donde organizo los turnos de 12 voluntarios.</p>"""),
    sec(3, "Mi propuesta de valor", """
<div class='callout'><div class='label'>Frase principal</div>
<p>Ayudo a pequeños negocios latinos en Miami a contar su historia en redes sociales para que más clientes del barrio los conozcan y vuelvan.</p></div>
<h3>En una línea</h3>
<p>Cuento la historia de los negocios del barrio para que la gente vuelva.</p>
<h3>Para presentarme en 30 segundos</h3>
<p>«Hola, soy Daniela. Estudio Administración de Empresas y durante un año manejé el Instagram del restaurante de mi tía en Doral. Publiqué tres veces por semana sin saltarme ninguna y armé el primer calendario de contenido, que todavía usan. Lo que más me enseñó fue un video donde mi tía explicaba la receta de su mamá: una clienta llegó por ese video, no por un descuento. Eso hago: ayudo a negocios latinos a contar su historia para que los vecinos los conozcan y vuelvan. Estoy buscando mi primera práctica en marketing digital.»</p>"""),
    sec(4, "A quién le hablo", """
<div class='grid2'>
<div><h3>Mi público</h3><p>La dueña o el gerente de una agencia pequeña o de un negocio local en Miami que busca su primera persona para redes sociales. También les hablo a reclutadores, profesores y dueños de pequeños negocios.</p></div>
<div><h3>Lo que les preocupa</h3><p>Contratar a alguien que prometa mucho, desaparezca a los dos meses y deje la cuenta peor que antes.</p>
<h3>Lo que valoran</h3><p>Constancia, honestidad y buena comunicación.</p></div>
</div>
<p><strong>Con quién no trabajo:</strong> lugares que me pidan comprar seguidores, inventar reseñas o trabajar sin contrato.</p>
<p><span class='ai'>Qué significa para la IA:</span> mi público tiene miedo de que lo dejen tirado. Todo lo que escribas para ellos debe mostrar constancia con hechos, como el año sin fallar una semana, no con adjetivos como «responsable» o «comprometida».</p>"""),
    sec(5, "Mi voz", """
<p>Mi voz es <strong>cercana, clara y entusiasta</strong>.</p>
<h3>Reglas de estilo</h3>
<ol>
<li>Frases cortas. Una idea por frase.</li>
<li>Explica como se lo explicaría a mi abuela: sin palabras raras y con un ejemplo real.</li>
<li>Un hecho vale más que un adjetivo. En vez de «soy constante», di «publiqué tres veces por semana durante un año».</li>
<li>Si no sé algo, lo digo y lo averiguo. Nada de fingir seguridad.</li>
<li>Entusiasmo sí, exageración no.</li>
<li>Háblale a la gente de tú, como a una vecina.</li>
</ol>
<div class='grid2'>
<div><h3>Palabras y frases que uso</h3><p><span class='tag'>paso a paso</span><span class='tag'>cuéntamelo como si fuera tu vecina</span><span class='tag'>vamos a lo simple</span></p></div>
<div><h3>Lo que nunca digo</h3><p><span class='tag no'>Soy una persona proactiva con capacidad de trabajo en equipo</span><span class='tag no'>orientada a resultados</span><span class='tag no'>sinergia</span></p></div>
</div>
<div class='callout'><div class='label'>Un párrafo con mi voz</div>
<p>Las redes son como la puerta del restaurante: si está abierta y alguien te saluda, entras. Yo me encargo de que la puerta esté abierta. Paso a paso: una foto real, una historia corta y una respuesta rápida a cada mensaje. Si algo no lo sé, te lo digo y lo averiguo.</p></div>"""),
    sec(6, "Mis valores en acción", """
<div class='value'><p><strong>La verdad antes que verme bien.</strong> En un proyecto de clase, un compañero quería copiar una campaña de internet y presentarla como nuestra. Propuse hacer una propia, aunque nos tomara dos noches más.</p>
<p><span class='ai'>Para la IA:</span> nunca exageres mis logros para que suenen mejor. Si falta un dato, pregúntame.</p></div>
<div class='value'><p><strong>Reconozco el trabajo de mi equipo.</strong> Cuando hablo de resultados, digo quién más ayudó.</p>
<p><span class='ai'>Para la IA:</span> no me presentes como la única autora de un logro compartido.</p></div>
<div class='value'><p><strong>Cumplo lo que prometo, aunque sea algo pequeño.</strong> Es por lo que quiero que la gente confíe en mí y por lo que quiero que me conozcan.</p>
<p><span class='ai'>Para la IA:</span> no prometas en mi nombre plazos ni resultados que yo no haya confirmado.</p></div>"""),
    sec(7, "Fortalezas y pruebas", """
<ul>
<li><strong>Constancia:</strong> manejé el Instagram del restaurante de mi tía de enero a diciembre de 2025 y publiqué tres veces por semana sin saltarme ninguna semana.</li>
<li><strong>Organización:</strong> hice el primer calendario de contenido del restaurante, que todavía usan, y organizo los turnos de 12 voluntarios en una hoja compartida desde marzo de 2024.</li>
<li><strong>Escucha:</strong> hago preguntas antes de proponer una idea.</li>
<li><strong>Estudios:</strong> tercer año de Administración de Empresas y un curso en línea de fundamentos de marketing digital, terminado en junio de 2026.</li>
<li><strong>Herramientas e idiomas:</strong> Canva (intermedio), Instagram y Reels (intermedio), hojas de cálculo (básico), español (nativo), inglés (avanzado).</li>
<li><span class='missing'>[COMPLETAR: resultados del Instagram con números, como seguidores o mensajes, solo si los tengo y mi tía está de acuerdo en compartirlos]</span></li>
</ul>"""),
    sec(8, "Análisis", """
<div class='reading'><div class='label'>Lectura de la IA</div>
<p>Esta es mi lectura de tus respuestas. Son observaciones, no hechos: corrígeme lo que no encaje.</p></div>
<h3>El patrón</h3>
<p>Tu historia, tus valores y tu propuesta dicen lo mismo: la gente vuelve por las personas. Lo aprendiste en la caja del restaurante, lo comprobaste con el video de la receta y es la base de lo que ofreces. Esa coherencia es tu mayor fortaleza, porque cualquier cosa que escribas sobre ti va a sonar verdadera.</p>
<h3>Lo que te hace diferente</h3>
<p>No ofreces «manejo de redes». Ofreces confianza de barrio, contada en español y en inglés. Tu mejor prueba no es un número de seguidores: es un año entero sin fallar, justo lo que tu público teme no encontrar.</p>
<h3>Contradicciones y vacíos</h3>
<ul>
<li>Te da miedo hablar de precios y tu meta es una práctica <strong>pagada</strong>. Vas a necesitar una respuesta preparada para cuando te pregunten cuánto esperas ganar.</li>
<li>Tu promesa central es cumplir, y a la vez dices que aceptas demasiadas cosas al mismo tiempo. Proteger tu constancia significa aprender a decir que no.</li>
<li>No hay resultados con números. No hace falta inventarlos: la constancia y la historia de la clienta ya prueban mucho.</li>
</ul>
<h3>Tres oportunidades</h3>
<ol>
<li>Usa la historia del video de la receta como inicio de tu carta de presentación y de tu resumen de LinkedIn. Es memorable y solo es tuya.</li>
<li>Arma un portafolio de una página con el calendario de contenido del restaurante y tres publicaciones reales, con permiso de tu tía.</li>
<li>Escribe una frase sobre lo que esperas de pago en la práctica y ensáyala conmigo en un simulacro de entrevista.</li>
</ol>"""),
    sec(9, "Mis límites", """
<div class='grid2'>
<div><h3>Nunca hagas ni afirmes por mí</h3><ul><li>Inventar experiencia o títulos.</li><li>Exagerar cifras o resultados.</li><li>Sonar como un folleto de empresa.</li></ul></div>
<div><h3>Pregúntame siempre antes de escribir</h3><ul><li>Fechas.</li><li>Nombres de empresas y cargos.</li><li>Cualquier resultado con números.</li></ul></div>
</div>
<p><strong>Uso de la IA:</strong> siempre digo que la IA me ayudó.</p>"""),
    sec(10, "Instrucciones para la IA", """
<p>Este documento es mi fuente de verdad. Léelo antes de ayudarme con cualquier cosa. Lo voy a pegar al inicio de cada conversación nueva o lo voy a guardar en un Proyecto o en un Gem.</p>
<h3>Cómo quiero que me ayudes</h3>
<p>Frases cortas. Ejemplos reales. Dame dos opciones y dime cuál suena más a mí.</p>
<h3>Para qué te voy a usar</h3>
<p>Hoja de vida, cartas de presentación, LinkedIn, práctica de entrevistas y publicaciones.</p>
<h3>Reglas</h3>""" + RULES),
    """<div class='verify'><h2>Afirmaciones para verificar</h2><ul>
<li>Las fechas: Instagram del restaurante de enero a diciembre de 2025, voluntariado desde marzo de 2024 y curso terminado en junio de 2026.</li>
<li>Mi nivel real de inglés y de cada herramienta.</li>
<li>Que mi tía está de acuerdo con que mencione el restaurante y la historia del video.</li>
<li>Que el calendario de contenido todavía se usa.</li>
</ul></div>""",
])

# ---------------------------------------------------------------- negocio
NEGOCIO = cover(
    "Jardines Luna Clara",
    "Marisol, dueña · Diseño y cuidado de jardines pequeños en el sur de Florida",
    "Quién soy, cómo trabaja mi negocio, cómo hablo y qué nunca prometo. Lo pego al inicio de cada conversación para que la IA responda a mis clientes como yo.",
    "<strong>Versión 1 · 2 de diciembre de 2026</strong><br>Escrito con IA a partir de mis respuestas al cuestionario de la clase.<br>Marisol y Jardines Luna Clara son inventados para este ejemplo.",
) + "".join([
    sec(1, "Resumen", """
<div class='callout'><div class='label'>En un párrafo</div>
<p>Soy Marisol, dueña de Jardines Luna Clara. Desde 2021 diseño y cuido jardines pequeños en casas del sur de Florida, con plantas que aguantan el calor y usan poca agua. Ayudo a familias ocupadas a tener un jardín sano y fácil de cuidar para que disfruten su casa sin pasar el fin de semana trabajando en ella. Lo que me hace distinta: digo la verdad antes de cobrar, explico todo en español y en inglés, respondo el mismo día y siempre voy yo a la primera visita. Hoy cuido 18 jardines al mes, la mayoría llegó por recomendación, y tengo lista de espera.</p></div>"""),
    sec(2, "Quién soy", """
<p>Aprendí de plantas con mi abuelo, en un patio de Maracaibo. En Florida trabajé ocho años en un vivero, de 2013 a 2021, atendiendo clientes y cuidando plantas. En 2021 empecé con mi propia camioneta y tres clientes.</p>
<p>El primer verano acepté demasiado trabajo y quedé mal con dos clientes. Desde entonces sé cuántos jardines puedo cuidar bien y tengo lista de espera. Me mueven la paciencia, la familia y el respeto por el agua.</p>"""),
    sec(3, "Mi propuesta de valor", """
<div class='callout'><div class='label'>Frase principal</div>
<p>Ayudo a familias ocupadas del sur de Florida a tener un jardín sano y fácil de cuidar para que disfruten su casa sin pasar el fin de semana trabajando en ella.</p></div>
<h3>En una línea</h3>
<p>Tu jardín sano, sin perder tus fines de semana.</p>
<h3>Para presentarme en 30 segundos</h3>
<p>«Soy Marisol, de Jardines Luna Clara. Cuido jardines pequeños en casas del sur de Florida, con plantas que aguantan el calor y usan poca agua. Muchas familias compran plantas que se mueren y sienten culpa cada vez que miran el patio. Yo voy a la primera visita, reviso el sol, la tierra y el riego, y te dejo una propuesta por escrito con el precio claro antes de empezar. Si una planta no es para tu casa, te lo digo antes de vendértela. Mándame tres fotos de tu jardín y empezamos.»</p>
<div class='grid2'>
<div><h3>Lo que ofrezco</h3><ul><li><strong>Mantenimiento mensual:</strong> poda, limpieza y revisión de riego.</li><li><strong>Diseño de jardín pequeño:</strong> visita, dibujo sencillo y lista de plantas.</li><li><strong>Rescate:</strong> una visita para revisar plantas enfermas y un plan por escrito.</li></ul></div>
<div><h3>Cómo trabajamos</h3><ol><li>Llamada corta y fotos del jardín.</li><li>Visita para ver sol, tierra y riego.</li><li>Propuesta por escrito, en español o en inglés.</li><li>Trabajo en la fecha acordada.</li><li>Mensaje de seguimiento a las dos semanas.</li></ol></div>
</div>"""),
    sec(4, "A quién le hablo", """
<div class='grid2'>
<div><h3>Mi cliente ideal</h3><p>Una familia con casa propia y patio pequeño, que trabaja toda la semana y quiere un jardín bonito sin complicarse. También les hablo a administradores de edificios pequeños y a los vecinos que me recomiendan.</p></div>
<div><h3>Lo que les preocupa</h3><p>Pagar por plantas que se mueren, jardineros que no avisan cuando no van y precios que cambian al final.</p>
<h3>Lo que valoran</h3><p>Puntualidad, precio claro y que alguien les explique.</p></div>
</div>
<p><strong>No es para mí:</strong> quien quiere un jardín grande listo en dos días o pide el precio más bajo sin dejarme ver el lugar.</p>
<p><span class='ai'>Qué significa para la IA:</span> los tres miedos de mis clientes son justo lo contrario de mis tres promesas: puntualidad, precio claro antes de empezar y honestidad. Cada mensaje debe responder a uno de esos miedos con un hecho concreto.</p>"""),
    sec(5, "Mi voz", """
<p>Mi voz es <strong>tranquila, directa y amable</strong>.</p>
<h3>Reglas de estilo</h3>
<ol>
<li>Español sencillo, y la versión en inglés cuando el cliente la necesita.</li>
<li>Explica cada nombre técnico la primera vez. Por ejemplo, riego por goteo: mangueras que dejan caer el agua gota a gota en la raíz.</li>
<li>Termina siempre con un paso fácil, como «mándame fotos».</li>
<li>Calma, no urgencia. Un jardín se cuida poco a poco.</li>
<li>Honestidad antes que venta: si algo no conviene, se dice.</li>
<li>Nunca hables mal de otros jardineros.</li>
</ol>
<div class='grid2'>
<div><h3>Palabras y frases que uso</h3><p><span class='tag'>poco a poco</span><span class='tag'>primero la raíz</span><span class='tag'>mándame fotos</span></p></div>
<div><h3>Lo que nunca digo</h3><p><span class='tag no'>Somos líderes en soluciones integrales de paisajismo</span><span class='tag no'>calidad premium</span></p></div>
</div>
<div class='callout'><div class='label'>Un párrafo con mi voz</div>
<p>Un jardín no se arregla en un día. Se cuida un poco cada semana. Si tu patio tiene sol fuerte toda la tarde, primero revisamos el riego y después escogemos plantas que aguanten. Poco a poco. Mándame tres fotos y te digo por dónde empezar.</p></div>"""),
    sec(6, "Mis valores en acción", """
<div class='value'><p><strong>Digo la verdad aunque pierda la venta.</strong> Una clienta quería palmas grandes junto a la pared. Le dije que en pocos años podían dañarla y le propuse algo más barato. Gané menos ese día, y después me recomendó con dos vecinas.</p>
<p><span class='ai'>Para la IA:</span> nunca empujes una venta. Si algo no le conviene al cliente, dilo.</p></div>
<div class='value'><p><strong>Cuido la casa ajena como si fuera mía.</strong> Voy yo a la primera visita y mando un mensaje de seguimiento después de cada trabajo.</p>
<p><span class='ai'>Para la IA:</span> en propuestas y respuestas, describe el cuidado concreto, no adjetivos.</p></div>
<div class='value'><p><strong>Llego a la hora que dije y explico todo antes de cobrar.</strong> Es por lo que quiero que confíen en mí.</p>
<p><span class='ai'>Para la IA:</span> nunca confirmes horarios ni precios sin preguntarme.</p></div>"""),
    sec(7, "Fortalezas y pruebas", """
<ul>
<li><strong>Crecimiento:</strong> de 3 a 18 jardines mensuales entre 2021 y 2026, con lista de espera propia desde 2024.</li>
<li><strong>Recomendaciones:</strong> la mayoría de mis clientes llegó por recomendación.</li>
<li><strong>Experiencia:</strong> ocho años en un vivero del sur de Florida (2013 a 2021) y dueña de Jardines Luna Clara desde 2021.</li>
<li><strong>Formación:</strong> curso de riego eficiente (2022) y taller de plantas nativas (2024).</li>
<li><strong>Material propio:</strong> una guía de riego de una página que entrego a cada cliente.</li>
<li><strong>Habilidades:</strong> diseño de jardines pequeños, riego por goteo y plantas nativas. Español nativo, inglés intermedio.</li>
<li><strong>Cómo trabajo:</strong> observación (encuentro el problema en la primera visita), claridad (dejo todo por escrito) y constancia (mando el seguimiento después de cada trabajo).</li>
</ul>"""),
    sec(8, "Análisis", """
<div class='reading'><div class='label'>Lectura de la IA</div>
<p>Esta es mi lectura de tus respuestas. Son observaciones, no hechos: corrígeme lo que no encaje.</p></div>
<h3>El patrón</h3>
<p>En tu negocio, la honestidad no es un adorno: es lo que te trae clientes. La historia de las palmas, la lista de espera y que casi todo llegue por recomendación cuentan lo mismo: decir la verdad antes de cobrar te consigue el próximo cliente.</p>
<h3>Lo que te hace diferente</h3>
<p>Compites por confianza, no por precio. Prometes solo lo que puedes cumplir, como puntualidad y precio claro, y te niegas a prometer lo que no controlas, como que una planta sobreviva. Esa frase que nunca dirías, «somos líderes en soluciones integrales», muestra justo el tono del que te alejas.</p>
<h3>Contradicciones y vacíos</h3>
<ul>
<li>Quieres contratar y entrenar a una segunda persona antes de junio de 2027, pero te cuesta delegar, y «siempre voy yo a la primera visita» es parte de lo que te diferencia. Hay que decidir qué parte es solo tuya y qué parte se puede enseñar.</li>
<li>Casi no publicas en redes y casi todo depende de recomendaciones. Hoy funciona, pero con un segundo equipo vas a necesitar más clientes que los que llegan de boca en boca.</li>
<li>Ofreces atención en español y en inglés, y tu inglés es intermedio. Para propuestas en inglés, pídeme un borrador y revísalo antes de enviarlo.</li>
</ul>
<h3>Tres oportunidades</h3>
<ol>
<li>Convierte tu guía de riego en una publicación mensual sencilla: un consejo, una foto y «mándame fotos». Es contenido que ya tienes.</li>
<li>Escribe tu primera visita como un manual de una página: qué miras, qué preguntas y qué dejas por escrito. Es el primer paso para delegar sin bajar la calidad.</li>
<li>Pide a tus clientes que te recomiendan una frase escrita, con su permiso, para tus redes y tu propuesta. Tu mejor prueba ya existe; falta contarla.</li>
</ol>"""),
    sec(9, "Mis límites", """
<div class='grid2'>
<div><h3>Nunca hagas ni afirmes por mí</h3><ul><li>Prometer que una planta va a sobrevivir.</li><li>Hablar mal de otros jardineros.</li><li>Usar palabras técnicas sin explicarlas.</li></ul></div>
<div><h3>Pregúntame siempre antes de escribir</h3><ul><li>Precios.</li><li>Fechas de visita.</li><li>Nombres de plantas.</li><li>Cualquier garantía.</li></ul></div>
</div>
<p><strong>Lo que prometo y lo que nunca garantizo:</strong> prometo puntualidad, precio claro antes de empezar y honestidad. Nunca garantizo que una planta sobreviva, porque depende del clima y del cuidado diario.</p>
<p><strong>Uso de la IA:</strong> lo digo cuando me preguntan.</p>"""),
    sec(10, "Instrucciones para la IA", """
<p>Este documento es la fuente de verdad sobre mí y sobre Jardines Luna Clara. Léelo antes de ayudarme con cualquier cosa. Lo voy a pegar al inicio de cada conversación nueva o lo voy a guardar en un Proyecto o en un Gem.</p>
<h3>Cómo quiero que me ayudes</h3>
<p>Explica los nombres técnicos. Termina con un paso fácil. Escribe en español sencillo y dame también la versión en inglés.</p>
<h3>Para qué te voy a usar</h3>
<p>Respuestas a clientes, propuestas, publicaciones y la guía de riego.</p>
<h3>Respuestas que ya tengo</h3>
<ul><li><strong>¿Cada cuánto vienen?</strong> Una vez al mes, o cada dos semanas en verano.</li><li><strong>¿Traen las plantas?</strong> Sí, o te acompaño a escogerlas.</li><li><strong>¿Qué pasa si llueve?</strong> Te aviso y movemos la visita dentro de la misma semana.</li></ul>
<p><strong>El próximo paso que pido siempre:</strong> que me manden tres fotos de su jardín por mensaje.</p>
<h3>Reglas</h3>""" + RULES),
    """<div class='verify'><h2>Afirmaciones para verificar</h2><ul>
<li>Los números: 18 jardines al mes, lista de espera desde 2024 y que la mayoría llegó por recomendación.</li>
<li>Las fechas: vivero de 2013 a 2021, curso de riego en 2022 y taller de plantas nativas en 2024.</li>
<li>Que la clienta de las palmas está de acuerdo con que cuente su historia, sin su nombre.</li>
<li>Mi nivel de inglés antes de prometer atención completa en inglés.</li>
</ul></div>""",
])


def render(body, title, out):
    html = f"<!doctype html><html lang='es'><head><meta charset='utf-8'><title>{title}</title><style>{CSS}</style></head><body>{body}</body></html>"
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "doc.html"
        src.write_text(html, encoding="utf-8")
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
             f"--user-data-dir={tmp}/profile", "--no-pdf-header-footer", "--virtual-time-budget=5000",
             f"--print-to-pdf={out}", src.as_uri()],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
    print(out)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    render(ESTUDIANTE, "Master Brain · Daniela (ejemplo ficticio)", OUT / "ejemplo-estudiante.pdf")
    render(NEGOCIO, "Master Brain · Jardines Luna Clara (ejemplo ficticio)", OUT / "ejemplo-negocio.pdf")
