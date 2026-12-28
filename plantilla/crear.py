"""Crea la plantilla de Calc «Practicar cuentas y fracciones» (sin macros).
Uso: python3 crear.py salida.xlsx [hoja] [nivel]; después se convierte a .ots con LibreOffice."""
import sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side, Protection
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule

SALIDA = sys.argv[1]
SEMILLA = int(sys.argv[2]) if len(sys.argv) > 2 else 1
NIVEL = sys.argv[3] if len(sys.argv) > 3 else "Fácil"
WEB = "https://calculadoraaliciaonline.net/"

F = "Liberation Sans"
AZUL, CLARO, GRIS = "1F3A5F", "FFF7D6", "5A6472"
def fuente(t=12, **k): return Font(name=F, size=t, **k)
fino = Side(style="thin", color="9AA5B1"); raya = Side(style="medium", color="222222")
caja = Border(left=fino, right=fino, top=fino, bottom=fino)
centro = Alignment(horizontal="center", vertical="center")
izq = Alignment(horizontal="left", vertical="center", wrap_text=True)
der = Alignment(horizontal="right", vertical="center")
entrada = PatternFill("solid", fgColor=CLARO)

wb = Workbook()
ini = wb.active; ini.title = "Inicio"
cu, fr, so, da = (wb.create_sheet(n) for n in ("Cuentas", "Fracciones", "Soluciones", "Datos"))

def pon(h, c, v, f=None, a=None, b=None, r=None):
    x = h[c]; x.value = v; x.font = f or fuente()
    if a: x.alignment = a
    if b: x.border = b
    if r: x.fill = r
    return x

def titulo(h, rango, texto):
    h.merge_cells(rango)
    pon(h, rango.split(":")[0], texto, fuente(18, bold=True, color="FFFFFF"), Alignment(horizontal="left", vertical="center", indent=1), r=PatternFill("solid", fgColor=AZUL))
    h.row_dimensions[1].height = 34

def pagina(h, area):
    h.sheet_view.showGridLines = False
    h.page_setup.orientation = "portrait"; h.page_setup.paperSize = 9
    h.page_setup.fitToWidth = 1; h.page_setup.fitToHeight = 1
    h.sheet_properties.pageSetUpPr.fitToPage = True
    h.print_area = area; h.print_options.horizontalCentered = True
    h.page_margins.left = h.page_margins.right = 0.6
    h.protection.sheet = True

# ---------- Inicio
titulo(ini, "A1:C1", "Practicar cuentas y fracciones")
for col, w in zip("ABC", (26, 18, 52)): ini.column_dimensions[col].width = w
pon(ini, "A3", "Número de hoja", fuente(12, bold=True), izq)
pon(ini, "B3", SEMILLA, fuente(16, bold=True), centro, caja, entrada).protection = Protection(locked=False)
pon(ini, "C3", "Escribe un número del 1 al 9999. Cada número da ejercicios distintos.", fuente(11, color=GRIS), Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1))
pon(ini, "A4", "Nivel", fuente(12, bold=True), izq)
pon(ini, "B4", NIVEL, fuente(14, bold=True), centro, caja, entrada).protection = Protection(locked=False)
pon(ini, "C4", "Elige Fácil, Medio o Difícil en la lista.", fuente(11, color=GRIS), Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1))
v1 = DataValidation(type="whole", operator="between", formula1="1", formula2="9999", showErrorMessage=True, error="Escribe un número entero del 1 al 9999.", errorTitle="Número de hoja")
v2 = DataValidation(type="list", formula1='"Fácil,Medio,Difícil"', allow_blank=False, showErrorMessage=True, error="Elige un nivel de la lista.", errorTitle="Nivel")
ini.add_data_validation(v1); ini.add_data_validation(v2); v1.add("B3"); v2.add("B4")
pasos = ["Cómo se usa",
 "1. Elige el número de hoja y el nivel en las casillas amarillas.",
 "2. Abre la hoja Cuentas o la hoja Fracciones y escribe tus resultados. Al lado aparece si están bien.",
 "3. Para trabajar en papel, imprime la hoja con las casillas vacías.",
 "4. La hoja Soluciones muestra los resultados y los pasos de cada fracción.",
 "El mismo número de hoja y el mismo nivel dan siempre los mismos ejercicios. Así puedes repartir una hoja hoy y corregirla otro día.",
 "Para dar a cada alumno una hoja distinta, cambia el número antes de imprimir."]
for i, t in enumerate(pasos):
    r = 6 + i; ini.merge_cells(f"A{r}:C{r}")
    pon(ini, f"A{r}", t, fuente(13 if i == 0 else 11, bold=i == 0), izq); ini.row_dimensions[r].height = 22 if i == 0 else 32
pon(ini, "A14", "Aciertos en Cuentas", fuente(11, bold=True), izq); pon(ini, "B14", "=Cuentas!F3", a=centro, b=caja)
pon(ini, "A15", "Aciertos en Fracciones", fuente(11, bold=True), izq); pon(ini, "B15", "=Fracciones!J3", a=centro, b=caja)
for r, t in ((17, "Sin macros. Funciona sin conexión y no recoge ningún dato."),
             (18, "Plantilla de Calculadora Alicia, hecha con ayuda de inteligencia artificial y comprobada con un programa aparte. Licencia CC BY 4.0.")):
    ini.merge_cells(f"A{r}:C{r}"); pon(ini, f"A{r}", t, fuente(10, color=GRIS), izq); ini.row_dimensions[r].height = 28
ini.merge_cells("A19:C19"); x = pon(ini, "A19", WEB, fuente(10, color="0B57A4", underline="single"), izq); x.hyperlink = WEB
x.font = fuente(10, color="0B57A4", underline="single")
pagina(ini, "A1:C19")

# ---------- Datos: números de cada ejercicio, calculados a partir del número de hoja
M = 2147483647
pon(da, "A1", "Hoja"); pon(da, "B1", "=MIN(9999,MAX(1,INT(N(Inicio!B3))))")
pon(da, "C1", "Nivel"); pon(da, "D1", '=IF(Inicio!B4="Difícil",3,IF(Inicio!B4="Medio",2,1))')
k = 0
def azar(lo, hi):
    """Entero entre lo y hi (textos de fórmula), fijo para cada hoja y nivel."""
    global k; k += 1
    x = f"MOD(MOD(($B$1*742938285+{k}*{104729*k % 65521}+$D$1*{7001 + k})*1,{M})*48271,{M})"
    x = f"MOD(({x}+{k * 7919 % 9973})*39373,{M})"
    return f"=({lo})+INT({x}/{M}*(({hi})-({lo})+1))"
niv = lambda a, b, c: f"CHOOSE($D$1,{a},{b},{c})"
for i, t in enumerate(("Nº", "Signo", "x", "y", "a", "b", "Resultado")): pon(da, "ABCDEFG"[i] + "3", t, fuente(11, bold=True))
for n in range(1, 21):
    r = 3 + n; op = "+−×÷"[(n - 1) // 5]
    da[f"A{r}"] = n; da[f"B{r}"] = op
    if op in "+−":
        lo, hi = niv(10, 100, 1000), niv(99, 999, 9999)
        da[f"C{r}"], da[f"D{r}"] = azar(lo, hi), azar(lo, hi)
        if op == "+": da[f"E{r}"], da[f"F{r}"], da[f"G{r}"] = f"=C{r}", f"=D{r}", f"=E{r}+F{r}"
        else: da[f"E{r}"], da[f"F{r}"], da[f"G{r}"] = f"=MAX(C{r},D{r})", f"=MIN(C{r},D{r})", f"=E{r}-F{r}"
    elif op == "×":
        da[f"C{r}"], da[f"D{r}"] = azar(niv(2, 12, 12), niv(10, 99, 99)), azar(niv(2, 2, 11), niv(10, 9, 99))
        da[f"E{r}"], da[f"F{r}"], da[f"G{r}"] = f"=C{r}", f"=D{r}", f"=E{r}*F{r}"
    else:
        da[f"C{r}"], da[f"D{r}"] = azar(niv(2, 11, 12), niv(10, 99, 99)), azar(niv(2, 2, 11), niv(9, 9, 25))
        da[f"E{r}"], da[f"F{r}"], da[f"G{r}"] = f"=C{r}*D{r}", f"=D{r}", f"=C{r}"
cab = ("Nº", "Signo", "d1", "n1", "d2 al azar", "d2", "n2", "a", "b", "c", "d", "Num.", "Den.", "MCD", "Num. final", "Den. final", "mcm")
for i, t in enumerate(cab): pon(da, "ABCDEFGHIJKLMNOPQ"[i] + "26", t, fuente(11, bold=True))
for n in range(1, 13):
    r = 26 + n; op = "++++−−−−××÷÷"[n - 1]
    da[f"A{r}"] = n; da[f"B{r}"] = op
    da[f"C{r}"] = azar(niv(4, 2, 5), niv(10, 9, 12)); da[f"D{r}"] = azar("1", f"C{r}-1")
    da[f"E{r}"] = azar(niv(2, 2, 5), niv(6, 9, 12))
    da[f"F{r}"] = f"=IF($D$1=1,C{r},E{r})" if op in "+−" else f"=E{r}"
    da[f"G{r}"] = azar("1", f"F{r}-1")
    if op == "−":  # la mayor delante; si son iguales, se suma una unidad a la primera
        c1 = f"D{r}*F{r}>=G{r}*C{r}"
        da[f"H{r}"] = f"=IF({c1},D{r}+IF(D{r}*F{r}=G{r}*C{r},C{r},0),G{r})"; da[f"I{r}"] = f"=IF({c1},C{r},F{r})"
        da[f"J{r}"] = f"=IF({c1},G{r},D{r})"; da[f"K{r}"] = f"=IF({c1},F{r},C{r})"
    else:
        for a, b in zip("HIJK", "DCGF"): da[f"{a}{r}"] = f"={b}{r}"
    da[f"Q{r}"] = f"=LCM(I{r},K{r})"
    if op in "+−":
        s = "+" if op == "+" else "-"
        da[f"L{r}"] = f"=H{r}*Q{r}/I{r}{s}J{r}*Q{r}/K{r}"; da[f"M{r}"] = f"=Q{r}"
    elif op == "×": da[f"L{r}"], da[f"M{r}"] = f"=H{r}*J{r}", f"=I{r}*K{r}"
    else: da[f"L{r}"], da[f"M{r}"] = f"=H{r}*K{r}", f"=I{r}*J{r}"
    da[f"N{r}"] = f"=GCD(L{r},M{r})"; da[f"O{r}"] = f"=L{r}/N{r}"; da[f"P{r}"] = f"=M{r}/N{r}"
da.sheet_state = "hidden"

def cabecera(h, c1, c2, fin):
    pon(h, c1, "Nombre: ______________________", fuente(11), Alignment(vertical="center"))
    pon(h, c2, '="Hoja "&Datos!B1&", nivel "&LOWER(Inicio!B4)', fuente(11, color=GRIS), Alignment(vertical="center"))

verde, naranja, rojo = Font(color="1B7A3D", bold=True), Font(color="9A5B00", bold=True), Font(color="B3261E", bold=True)
def colores(h, rango, c):
    h.conditional_formatting.add(rango, FormulaRule(formula=[f'{c}="Correcto"'], font=verde))
    h.conditional_formatting.add(rango, FormulaRule(formula=[f'LEFT({c},4)="Bien"'], font=naranja))
    h.conditional_formatting.add(rango, FormulaRule(formula=[f'{c}="Revisa"'], font=rojo))

# ---------- Cuentas
titulo(cu, "A1:F1", "Cuentas")
for col, w in zip("ABCDEF", (6, 13, 5, 13, 16, 26)): cu.column_dimensions[col].width = w
cu.row_dimensions[2].height = 24
cabecera(cu, "A2", "E2", "F")
pon(cu, "A3", "Escribe el resultado en la casilla amarilla.", fuente(11, color=GRIS), Alignment(vertical="center"))
pon(cu, "F3", '=COUNTIF(F5:F28,"Correcto")&" de 20"', fuente(12, bold=True), der)
r = 4
for g, nom in enumerate(("Sumas", "Restas", "Multiplicaciones", "Divisiones exactas")):
    pon(cu, f"A{r}", nom, fuente(12, bold=True, color=AZUL), Alignment(vertical="bottom")); cu.row_dimensions[r].height = 24; r += 1
    for j in range(5):
        n = g * 5 + j + 1; d = 3 + n; cu.row_dimensions[r].height = 25
        pon(cu, f"A{r}", f"{n}.", fuente(10, color=GRIS), centro)
        pon(cu, f"B{r}", f"=Datos!E{d}", fuente(14), der); pon(cu, f"C{r}", f"=Datos!B{d}", fuente(14), centro)
        pon(cu, f"D{r}", f'=Datos!F{d}&" ="', fuente(14), Alignment(horizontal="left", vertical="center"))
        pon(cu, f"E{r}", None, fuente(14), centro, caja, entrada).protection = Protection(locked=False)
        pon(cu, f"F{r}", f'=IF(E{r}="","",IF(ISNUMBER(E{r}),IF(E{r}=Datos!G{d},"Correcto","Revisa"),"Revisa"))', fuente(11), Alignment(horizontal="left", vertical="center", indent=1))
        r += 1
FIN_C = r - 1
assert FIN_C == 27
colores(cu, "F5:F27", "$F5"); pagina(cu, "A1:F27")

# ---------- Fracciones
titulo(fr, "A1:J1", "Fracciones")
for col, w in zip("ABCDEFGHIJ", (6, 7, 5, 7, 5, 9, 3, 3, 3, 40)): fr.column_dimensions[col].width = w
fr.row_dimensions[2].height = 24
cabecera(fr, "A2", "J2", "J")
pon(fr, "A3", "Arriba el numerador y abajo el denominador.", fuente(11, color=GRIS), Alignment(vertical="center"))
pon(fr, "J3", '=(COUNTIF(J5:J39,"Correcto")+COUNTIF(J5:J39,"Bien*"))&" de 12"', fuente(12, bold=True), der)
for n in range(1, 13):
    r = 5 + (n - 1) * 3; d = 26 + n
    fr.row_dimensions[r].height = fr.row_dimensions[r + 1].height = 19; fr.row_dimensions[r + 2].height = 8
    for c, v, f in (("A", f"{n}.", fuente(10, color=GRIS)), ("C", f"=Datos!B{d}", fuente(14)), ("E", "=", fuente(14))):
        fr.merge_cells(f"{c}{r}:{c}{r+1}"); pon(fr, f"{c}{r}", v, f, centro)
    fr[f"E{r}"].data_type = "s"
    for c, a, b in (("B", "H", "I"), ("D", "J", "K")):
        pon(fr, f"{c}{r}", f"=Datos!{a}{d}", fuente(14), centro, Border(bottom=raya)); pon(fr, f"{c}{r+1}", f"=Datos!{b}{d}", fuente(14), centro)
    for q in (r, r + 1):
        pon(fr, f"F{q}", None, fuente(14), centro, Border(left=fino, right=fino, top=fino if q == r else raya, bottom=raya if q == r else fino), entrada).protection = Protection(locked=False)
    A, B = f"F{r}", f"F{r+1}"
    fr.merge_cells(f"J{r}:J{r+1}")
    pon(fr, f"J{r}", f'=IF(OR({A}="",{B}=""),"",IF(AND(ISNUMBER({A}),ISNUMBER({B})),IF(AND({B}<>0,{A}*Datos!P{d}={B}*Datos!O{d}),'
        f'IF(ABS({B})=Datos!P{d},"Correcto","Bien, pero se puede simplificar"),"Revisa"),"Revisa"))', fuente(11), Alignment(vertical="center"))
pon(fr, "A41", "Si el resultado es un número entero, escribe 1 en el denominador.", fuente(10, color=GRIS))
colores(fr, "J5:J39", "$J5"); pagina(fr, "A1:J41")

# ---------- Soluciones
titulo(so, "A1:D1", "Soluciones")
for col, w in zip("ABCD", (6, 30, 6, 48)): so.column_dimensions[col].width = w
pon(so, "A2", '="Hoja "&Datos!B1&", nivel "&LOWER(Inicio!B4)', fuente(11, color=GRIS))
pon(so, "A4", "Cuentas", fuente(13, bold=True, color=AZUL)); pon(so, "C4", "Fracciones, paso a paso", fuente(13, bold=True, color=AZUL))
for n in range(1, 21):
    r = 4 + n; d = 3 + n; so.row_dimensions[r].height = 21
    pon(so, f"A{r}", f"{n}.", fuente(10, color=GRIS), centro)
    pon(so, f"B{r}", f'=Datos!E{d}&" "&Datos!B{d}&" "&Datos!F{d}&" = "&Datos!G{d}', a=izq)
for n in range(1, 13):
    r = 4 + n; d = 26 + n; op = "++++−−−−××÷÷"[n - 1]; D = lambda c: f"Datos!{c}{d}"
    pon(so, f"C{r}", f"{n}.", fuente(10, color=GRIS), centro)
    t = f'{D("H")}&"/"&{D("I")}&" {op} "&{D("J")}&"/"&{D("K")}'
    if op in "+−": t += f'&IF({D("I")}={D("K")},""," = "&{D("H")}*{D("Q")}/{D("I")}&"/"&{D("Q")}&" {op} "&{D("J")}*{D("Q")}/{D("K")}&"/"&{D("Q")})'
    if op == "÷": t += f'&" = "&{D("H")}&"/"&{D("I")}&" × "&{D("K")}&"/"&{D("J")}'
    t += f'&" = "&{D("L")}&"/"&{D("M")}&IF({D("P")}=1," = "&{D("O")},IF({D("N")}=1,""," = "&{D("O")}&"/"&{D("P")}))'
    pon(so, f"D{r}", "=" + t, a=izq)
for r, t in ((18, "Sumas y restas: se busca el mínimo común múltiplo de los denominadores."),
             (19, "Multiplicación: numerador por numerador y denominador por denominador."),
             (20, "División: se multiplica por la segunda fracción invertida."),
             (21, "Al final se divide arriba y abajo entre el máximo común divisor.")):
    pon(so, f"D{r}", t, fuente(9, color=GRIS), izq); so.row_dimensions[r].height = 26
pagina(so, "A1:D24")
wb.properties.title = "Practicar cuentas y fracciones"; wb.properties.creator = "Calculadora Alicia"; wb.properties.language = "es-ES"
wb.save(SALIDA)
