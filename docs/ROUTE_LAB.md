# Urban Crisis · Bakı üçün təxliyə məşqi

## Bazar müşahidələri

| Məhsul | İstifadəçinin işi | Urban Crisis üçün qərar |
| --- | --- | --- |
| [Red Cross Emergency](https://www.redcross.org/get-help/how-to-prepare-for-emergencies/mobile-apps.html) | Ailə ilə hazırlıq, xəritə və açıq sığınacaqları tapmaq | Ailə məşq siyahısı, boş yer sayı, maneəsiz seçim |
| [Watch Duty](https://support.watchduty.org/hc/en-us/articles/49118830622093-What-s-Free-in-Watch-Duty-and-What-Does-a-Membership-Add) | Hadisə xəritəsi və təxliyə zonalarına sərbəst baxış | Qeydiyyatsız məşq, seçilən nöqtələr və sxemdə yolun dəyişməsi |
| [FHN](https://fhn.gov.az/az/) | Rəsmi məlumat və 112 qaynar xətti | Əsas tətbiqdə real zəng və təlim əməliyyatları ayrı göstərilir |

## İlk pilot

İlkin auditoriya universitetlərdə təxliyə məşqi təşkil edənlər və tələbələrdir. Hipotez belədir ki, eyni nöqtədən iki ssenarini müqayisə edən istifadəçi ehtiyat məntəqəni daha asan seçəcək. Bu, istifadəçi araşdırması ilə hələ yoxlanmayıb.

1. Tələbəyə Nizami küçəsindən ən az dolu məntəqəni tapmağı təklif edin.
2. Məntəqə dolduqda hansı alternativin qaldığını və vaxt fərqini soruşun.
3. Maneəsiz rejimdə seçimlərin necə dəyişdiyini izah etməsini istəyin.
4. Ölçün — tapşırığı köməksiz bitirənlərin payı, ilk düzgün seçimə qədər vaxt və simulyasiyanı real xidmət hesab edənlərin sayı. Son göstərici sıfırdan böyükdürsə, xəbərdarlıqları yenidən işləyin.

## Texniki sərhədlər

Məşq mövcud seed və Dijkstra mühərrikindən istifadə edir. Sxem 4 × 4 nümunə şəbəkəsidir. Yol bağlanması ilkin ən sürətli yolun ilk hissəsini, doluluq isə ilkin hədəfi dəyişir. Başlanğıc artıq məntəqədirsə, bağlanacaq yol olmaya bilər. Boş yer sayı fiziki tutumdan hesablanır. Mühərrik qəbul həddinə çatan və ya təchizatı az olan məntəqəni siyahıdan çıxarır.

Məşq API-yə müraciət etmir. Seçilmiş demo nöqtələrinin identifikatorları və plan işarələri cari brauzerin yerli yaddaşında saxlanılır. GitHub Pages və Cloudflare ayrı domenlərdir, seçimlər sinxronlaşmır. Planın aşağısındakı düymə ilə qeydləri silmək olar.

## Yeniləmə

Paketlər quraşdırıldıqdan sonra repoda aşağıdakı əmrlə statik demonu yenidən yaradın və lab/demo.js faylını mənbə dəyişiklikləri ilə birlikdə commit edin.

```sh
npx --yes esbuild@0.28.2 lab/demo.tsx --bundle --minify --outfile=lab/demo.js
```

GitHub Pages /lab/ statik demonu göstərir. Kök ünvan Cloudflare tətbiqinə yönləndirir. Əsas tətbiqin yenilənməsi üçün README-dəki Cloudflare yayım addımları ayrıca yerinə yetirilir.
