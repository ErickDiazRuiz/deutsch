#!/usr/bin/env bash
# Prueba en el emulador: instala, abre, pone el resumen del widget y hace capturas.
set -x; mkdir -p cap; A=de.erickdiaz.meindeutsch
adb install -r android/b/mein-deutsch.apk || exit 1
adb logcat -c; adb shell am start -W -n $A/.MainActivity; sleep 35; adb exec-out screencap -p > cap/1-inicio.png
adb shell am start -W -n $A/.MainActivity --es ruta ajustes; sleep 8; adb exec-out screencap -p > cap/2-ajustes.png
adb shell input keyevent KEYCODE_BACK; sleep 2; adb shell am start -W -n $A/.MainActivity --es ruta gram/satz2; sleep 6; adb exec-out screencap -p > cap/3-gramatica.png
adb shell am start -W -a android.intent.action.VIEW -d "meindeutsch://vincular/AAAAAAAAAAAAAAAAAAAAAA.BBBBBBBBBBBBBBBB.CCCCCCCCCCCCCCCCCCCCCCCC"; sleep 6; adb exec-out screencap -p > cap/4-vincular.png
adb root; sleep 4
adb shell cat /data/data/$A/shared_prefs/datos.xml | head -c 900 > cap/resumen.txt
adb shell appwidget grantbind --package $A --user 0
adb shell dumpsys appwidget | grep -i -A3 meindeutsch | head -20 > cap/widget.txt
adb shell pm grant $A android.permission.POST_NOTIFICATIONS
adb shell am broadcast -n $A/.Reminder -a de.erickdiaz.meindeutsch.AVISO; sleep 3
adb shell cmd statusbar expand-notifications; sleep 3; adb exec-out screencap -p > cap/5-aviso.png
adb shell pidof $A > cap/vivo.txt; adb logcat -d -s AndroidRuntime:E chromium:E chromium:I | tail -60 > cap/log.txt
exit 0
