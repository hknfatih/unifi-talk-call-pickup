#!/bin/sh
set -eu
mkdir -p /tmp/conf
secret=$(cat /proc/sys/kernel/random/uuid)
cat >/tmp/conf/freeswitch.xml <<EOF
<document type="freeswitch/xml">
<section name="configuration">
<configuration name="modules.conf"><modules>
<load module="mod_commands"/>
<load module="mod_dptools"/>
<load module="mod_loopback"/>
<load module="mod_dialplan_xml"/>
<load module="mod_event_socket"/>
</modules></configuration>
<configuration name="event_socket.conf"><settings>
<param name="listen-ip" value="127.0.0.1"/>
<param name="listen-port" value="8021"/>
<param name="password" value="$secret"/>
</settings></configuration>
</section>
<section name="dialplan"><context name="lab">
<extension name="desk"><condition field="destination_number" expression="^101$">
<action application="ring_ready"/><action application="sleep" data="20000"/>
</condition></extension>
</context></section>
</document>
EOF
mkdir -p /tmp/log /tmp/db
freeswitch -nonat -nf -conf /tmp/conf -log /tmp/log -db /tmp/db >/tmp/startup 2>&1 &
cli() { fs_cli -p "$secret" -x "$1"; }
for i in $(seq 1 25); do
  if cli status 2>/dev/null | grep -q '^UP'; then break; fi
  sleep 1
done
cli version || { tail -30 /tmp/startup; exit 1; }
cli 'bgapi originate null/100 &bridge(loopback/101/lab/XML,pickup/lab-101)'
sleep 2
before=$(cli 'show channels')
echo "$before"
echo "$before" | grep -q ',loopback/101-a,.*RINGING'
cli 'bgapi originate null/102 &pickup(lab-101)'
sleep 2
after=$(cli 'show channels')
echo "$after"
echo "$after" | grep -q 'null/100'
echo "$after" | grep -q 'null/102'
if echo "$after" | cut -d, -f5 | grep -Eq 'loopback/|pickup/'; then exit 1; fi
cli 'show calls' | grep 'null/100' | grep 'null/102'
echo 'PASS native pickup and desk release'
