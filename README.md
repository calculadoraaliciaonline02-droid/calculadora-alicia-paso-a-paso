# Calculadora Alicia: cuentas paso a paso

Extensión gratuita para Microsoft Edge y Google Chrome que resuelve cuentas de primaria y secundaria enseñando el procedimiento, no solo el resultado.

**[Pruébala en el navegador, sin instalar nada](https://calculadoraaliciaonline02-droid.github.io/calculadora-alicia-paso-a-paso/)**

**[Instálala gratis desde la tienda de Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/hoencacbiamoledfhljnhibnbpbhhpec)**

## Qué hace

- **Resolver:** sumas, restas, multiplicaciones y divisiones con la cuenta colocada como en el cuaderno y una explicación por línea. Admite decimales con coma o con punto.
- **Fracciones:** suma, resta, multiplica y divide dos fracciones, con el m.c.m., la simplificación y el número mixto.
- **Practicar:** ejercicios nuevos en tres niveles, corregidos al momento.

Funciona sin conexión, no pide permisos y no guarda ni envía datos.

## Instalarla sin la tienda (Chrome o Edge)

1. Descarga este repositorio (**Code > Download ZIP**) y descomprímelo.
2. Abre `edge://extensions` o `chrome://extensions`.
3. Activa el **modo de desarrollador**.
4. Pulsa **Cargar descomprimida** y elige la carpeta `extension`.

## App para Linux

`escritorio/` contiene la misma calculadora como app de escritorio y `snap/` la receta para el Snap Store. Para abrirla desde el repositorio:

```sh
cd escritorio
npm install
npm start
```

## Usar el motor en otro proyecto

`extension/motor.js` no tiene dependencias y calcula con enteros, así que no arrastra errores de coma flotante.

```html
<script src="motor.js"></script>
<script>
  const r = Motor.resolver('÷', '125', '4');
  r.resultado; // "31,25"
  r.pasos;     // explicación de cada paso
  r.cuenta;    // líneas de la cuenta colocada

  Motor.fraccion('+', 5, 6, 3, 4).resultado; // "19/12"
</script>
```

Las operaciones se escriben con los signos `+`, `−`, `×` y `÷`. Límites: 9 cifras enteras, 4 decimales por número y 4 decimales en el cociente.

## Pruebas

`node test.js` compara más de 90 000 cuentas, fracciones y ejercicios al azar con un cálculo independiente.

## Plantilla para LibreOffice Calc

La carpeta `plantilla/` genera una hoja con cuentas y fracciones para practicar, con las soluciones aparte y sin macros. Está publicada como [plantilla gratuita en LibreOffice Extensions](https://extensions.libreoffice.org/en/extensions/show/99992).

## Más material

En [calculadoraaliciaonline.net](https://calculadoraaliciaonline.net/) están la calculadora completa, las guías por tema y las fichas en PDF para imprimir.

## Licencia

[MIT](LICENSE)
