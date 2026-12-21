# Lab preparation (TR)

## Donanım
- Mini PC; öneri: x86-64, 4 GB RAM veya üzeri, SSD, Ethernet (kesin gereksinim değil).
- Güncel, desteklenen Linux sürümünü FreeSWITCH kurulum yöntemiyle birlikte seçin; Debian tabanlı bir lab uygun adaydır.
- 3 SIP uç noktası: arayan 100, hedef 101, devralan 102. Ek 103 yetkisiz senaryosu için softphone olabilir. Birden fazla fiziksel telefon şart değil.
- Ayrı VLAN veya izole yerel ağ; WAN'dan SIP/ESL erişimi kapalı. Üretim UniFi Talk kurulumuna dokunmayın. Güçlü benzersiz SIP parolaları; örnek parolaları yayımlamayın.
- Üçüncü taraf operatör veya gerçek müşteri numarası ilk testler için gerekmez. Harici ve acil çağrı yönleri tanımlanmasın.

## İlk oturumda kaydedilecekler
Mini PC modeli, CPU mimarisi, RAM, işletim sistemi ve FreeSWITCH paket/sürümü, telefon modeli ve firmware, kullanılacak test ağı. Her uç nokta için yerel IP (kamuya açık raporda anonimleştirin). UniFi telefonları kilitsiz ve üçüncü taraf PBX moduna uygun ise labda kullanılabilir; mevcut Talk kayıtlarını taşımak için önce ayrı test cihazı tercih edin.

## Baseline
100 → 101 ve 100 → 102 dahili çağrıları: çift yönlü ses, kapanış, iptal ve tekrar arama. Normal çağrılar çalışmadan pickup kodu eklenmez.
Ardından test matrisinin her satırını gerçek cihazda çalıştırın. Başarısız durumlar da yayımlanır. Her testten önce ve sonra gerçek ses/görüşme durumunu ve çağrı sonlanmasını doğrulayın.

## Kanıt
Sürüm, test tarihi, test kimliği, beklenen/gerçek davranış, Pass/Fail/Blocked, maskelenmiş SIP/FreeSWITCH kayıtları ve gerektiğinde video. Telefon numaraları, IP, çağrı kimlikleri, kullanıcı bilgileri ve gizli anahtarları paylaşmadan önce temizleyin.
