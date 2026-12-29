#!/usr/bin/env bash
# Prueba en el emulador: instala, abre, pone el resumen del widget y hace capturas.
set -x; mkdir -p cap; A=de.erickdiaz.meindeutsch
adb install -r android/b/mein-deutsch.apk || exit 1
adb logcat -c; adb shell am start -W -n $A/.MainActivity; sleep 35; adb exec-out screencap -p > cap/1-inicio.png
adb shell am start -W -n $A/.MainActivity --es ruta ajustes; sleep 8; adb exec-out screencap -p > cap/2-ajustes.png
adb shell input keyevent KEYCODE_BACK; sleep 2; adb shell am start -W -n $A/.MainActivity --es ruta gram/satz2; sleep 12; adb exec-out screencap -p > cap/3-gramatica.png
adb shell am start -W -a android.intent.action.VIEW -d "meindeutsch://vincular/AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBB.CCCCCCCCCCCCCCCCCCCCCCCC"; sleep 6; adb exec-out screencap -p > cap/4-vincular.png
adb shell am start -W -n $A/.MainActivity -a $A.PONER_WIDGET; sleep 5; adb exec-out screencap -p > cap/6-poner.png
tocar() { adb shell uiautomator dump /sdcard/u.xml >/dev/null; adb pull /sdcard/u.xml cap/u.xml >/dev/null; python3 - "$@" <<'PY'
import re,sys
x=open('cap/u.xml').read()
for t in sys.argv[1:]:
    m=re.search(r'(?:text|content-desc)="'+t+r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',x)
    if m: a=list(map(int,m.groups()));print((a[0]+a[2])//2,(a[1]+a[3])//2);break
PY
}
XY=$(tocar "Add to home screen" "Add automatically" "Add"); echo "botón: $XY"; [ -n "$XY" ] && adb shell input tap $XY; sleep 5
adb shell input keyevent KEYCODE_HOME; sleep 4; adb exec-out screencap -p > cap/7-widget.png
XY=$(tocar "Otra palabra"); [ -n "$XY" ] && adb shell input tap $XY; sleep 3; adb exec-out screencap -p > cap/8-otra.png
XY=$(tocar "Practicar"); [ -n "$XY" ] && adb shell input tap $XY; sleep 8; adb exec-out screencap -p > cap/9-practicar.png
adb root; sleep 4
# Widget del resumen con un día inventado
adb shell am start -W -n $A/.MainActivity -a $A.PONER_WIDGET --ez metas true; sleep 5; adb exec-out screencap -p > cap/11-poner-metas.png
XY=$(tocar "Add to home screen" "Add automatically" "Add"); [ -n "$XY" ] && adb shell input tap $XY; sleep 5
adb shell am force-stop $A; F=/data/data/$A/shared_prefs/datos.xml; H=$(adb shell date +%F | tr -d '\r'); N1=$(adb shell 'date -d @$(($(date +%s)+180)) +%FT%H:%M' | tr -d '\r'); N2=$(adb shell 'date -d @$(($(date +%s)+93600)) +%FT%H:%M' | tr -d '\r'); adb pull $F d.xml
python3 - "$H" "$N1" "$N2" <<'PY'
import sys,json,re
from xml.sax.saxutils import escape
it=[["scale","#b39cd4","Pésate","Toca hoy · 06:45","peso-registrar",0],["utensils","#dd9c86","Desayuno","Bowl de avena · 380 kcal","comida",1],["utensils","#dd9c86","Almuerzo","Pollo al horno con papas y ensalada · 620 kcal","comida",0],["utensils","#dd9c86","Cena","Pan con palta y huevo + Café con leche · 340 kcal","comida",0],["dumbbell","#d8b46e","Gym","Piernas · 0 / 6","gym",0],["footprints","#77b7b4","Correr","8 km, En ruta","correr",0],["shopping-cart","#dd9c86","Haz las compras","18 productos","comida-compras",0]]
j=json.dumps({"lang":"es","av":{"w":[1,4],"h":"06:45","u":"2026-01-01","t":"Toca pesarte","s":"Toca para registrar tu peso."},"nv":[{"a":a,"t":"Deja listo para mañana","s":"Desayuno, Bowl choco avena: remoja la avena con la leche.\nPasa del congelador al refrigerador: 500 g de Pechuga de pollo","r":"metas/#comida"} for a in sys.argv[2:4]],"days":[{"d":sys.argv[1],"s":"380 de 1.540 kcal","it":it}]},ensure_ascii=False)
s=re.sub(r'\s*<string name="metas">.*?</string>','',open('d.xml').read(),flags=re.S)
open('d.xml','w').write(s.replace('</map>','    <string name="metas">'+escape(j,{'"':'&quot;'})+'</string>\n</map>'))
PY
U=$(adb shell stat -c %u:%g $F | tr -d '\r'); adb push d.xml $F; adb shell chown $U $F; adb shell chmod 660 $F; adb shell restorecon $F
adb shell am broadcast -n $A/.Reminder -a $A.AVISO; sleep 3; adb shell input keyevent KEYCODE_HOME; sleep 3
for i in 1 2 3; do adb exec-out screencap -p > cap/12-metas-$i.png; adb shell input swipe 900 1200 150 1200 250; sleep 3; done
adb shell pm grant $A android.permission.POST_NOTIFICATIONS; adb shell am broadcast -n $A/.Peso -a $A.PESO; sleep 3
{ adb shell date; adb shell dumpsys alarm | grep -A8 "$A.PESO" | head -24; adb shell dumpsys notification --noredact | grep -A40 "pkg=$A.*id=3" | grep -E "id=3|android.title|android.text|importance" | head; } > cap/peso.txt
adb shell cmd statusbar expand-notifications; sleep 3; adb exec-out screencap -p > cap/14-peso.png
for i in $(seq 1 24); do adb shell dumpsys notification --noredact | grep -q "pkg=$A.*id=4" && break; sleep 10; done
adb shell cmd statusbar collapse; sleep 1; adb shell cmd statusbar expand-notifications; sleep 3; adb exec-out screencap -p > cap/16-noche.png
{ echo "$N1 $N2"; adb shell date; adb shell dumpsys alarm | grep -A3 "$A.NOCHE" | head -4; adb shell dumpsys notification --noredact | grep -A60 "pkg=$A.*id=4" | grep -E "id=4|android.title=|android.text=|android.bigText" | head -5; } > cap/noche.txt
XY=$(tocar "Toca pesarte"); [ -n "$XY" ] && adb shell input tap $XY; sleep 25; adb exec-out screencap -p > cap/15-peso-abre.png
adb shell input keyevent KEYCODE_HOME; sleep 3; XY=$(tocar "Gym"); echo "gym: $XY"; [ -n "$XY" ] && adb shell input tap $XY && sleep 15; adb exec-out screencap -p > cap/13-gym.png
adb shell cat /data/data/$A/shared_prefs/datos.xml | head -c 900 > cap/resumen.txt
adb shell appwidget grantbind --package $A --user 0
adb shell dumpsys appwidget | grep -i -A3 meindeutsch | head -20 > cap/widget.txt
adb shell pm grant $A android.permission.POST_NOTIFICATIONS
adb shell am broadcast -n $A/.Reminder -a de.erickdiaz.meindeutsch.AVISO; sleep 3
adb shell cmd statusbar expand-notifications; sleep 3; adb exec-out screencap -p > cap/5-aviso.png
adb shell cmd statusbar collapse; adb shell input keyevent KEYCODE_HOME; sleep 2
adb shell am broadcast -n $A/.Rest -a $A.DESCANSO_PRUEBA; sleep 2; adb shell dumpsys alarm | grep -B2 -A6 "$A.DESCANSO" | head -24 > cap/alarma.txt
adb shell input keyevent KEYCODE_SLEEP; date +%T >> cap/alarma.txt; sleep 18; adb shell dumpsys power | grep mWakefulness= >> cap/alarma.txt
adb shell dumpsys notification --noredact | grep -A40 "pkg=$A.*id=2" | grep -E "id=2|channel=|android.title|android.text|importance|when=" | head -12 >> cap/alarma.txt
adb shell dumpsys vibrator_manager | grep -i $A | tail -3 >> cap/alarma.txt
adb shell input keyevent KEYCODE_WAKEUP; sleep 3; adb exec-out screencap -p > cap/10-descanso.png
adb shell pidof $A > cap/vivo.txt; adb logcat -d -s AndroidRuntime:E chromium:E chromium:I | tail -60 > cap/log.txt
exit 0
