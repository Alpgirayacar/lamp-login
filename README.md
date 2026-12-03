# lamp-login

Karanlık bir oda, zincirli bir ayaklı lamba ve cam görünümlü bir giriş kartı. Ziyaretçi zinciri
çekince oda aydınlanır, kart bir sayfa gibi dönerek gelir, ardından kartın içindekiler sırayla
belirir. Fare imlecini yumuşak bir ışık izler.

Bağımlılığı yoktur. Sıkı bir CSP ile çalışır (`script-src 'self'; style-src 'self'`): satır içi
stil ya da script yoktur. JavaScript kapalıysa sayfa ışık açık hâlde çizilir, form doğrudan görünür.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `dist/lamp-login.css` | Oda, lamba, kart, hazır form/buton stilleri |
| `dist/lamp-login.js` | Işığı açıp kapatır, imleç ışığı, şifre göster/gizle |
| `templates/jinja/lamp_login.html` | Jinja2 makroları: `room(...)` ve `svg(...)` |
| `templates/html/lamp.svg.html` | Jinja olmayan sayfalar için lamba SVG'si |
| `examples/form.html` | Kullanıcı adı + şifre formu (kart sağdan gelir) |
| `examples/google.html` | Küçük "Google ile giriş" kutusu (kart soldan gelir) |

Örnekleri görmek için `examples/form.html` ya da `examples/google.html` dosyasını tarayıcıda açın.

## Bir projeye eklemek (Jinja2 / FastAPI / Flask)

1. `dist/lamp-login.css` ve `dist/lamp-login.js` dosyalarını projenin static klasörüne kopyalayın.
2. `templates/jinja/lamp_login.html` dosyasını şablon klasörüne kopyalayın.
3. Giriş sayfasında:

```jinja
{% import "lamp_login.html" as lamp %}
{# <head> içinde: #}
<link rel="stylesheet" href="/static/lamp-login.css">
<script src="/static/lamp-login.js" defer></script>

{% call lamp.room(hint_off="ZİNCİRİ ÇEK", hint_on="SÖNDÜRMEK İÇİN TEKRAR ÇEK",
                  label_off="Lambayı yak", label_on="Lambayı söndür",
                  reveal="left", open=error, card_class="is-compact", title="Giriş") %}
  <h2 class="lamp-title" data-step="1">Giriş</h2>
  <a class="lamp-btn" href="/auth/google/start" data-step="2" data-lamp-focus>Google ile giriş yap</a>
{% endcall %}
```

Jinja olmayan bir sitede `examples/form.html` içindeki `<section class="lamp-room">` bloğunu
kopyalayın; lamba SVG'si `templates/html/lamp.svg.html` içindedir.

## Seçenekler

`room(...)` makrosunun parametreleri (ya da `.lamp-room` üzerindeki öznitelikler):

| Parametre | Öznitelik | Varsayılan | Anlamı |
|---|---|---|---|
| `reveal` | `data-reveal` | `right` | Kart hangi taraftan dönerek gelir: `right` / `left` |
| `lamp_side` | `data-lamp-side` | `left` | Lamba kartın solunda mı sağında mı: `left` / `right` |
| `open` | `data-open` | kapalı | Sayfa ışık açık başlar (ör. kartta bir hata mesajı varsa) |
| `card_id` | – | `lamp-card` | Kartın id'si |
| `card_class` | – | – | Karta ek sınıf; `is-compact` dar kart (360px) |
| `title` | – | – | Ekran okuyucular için gizli `<h1>` |
| `hint_off` / `hint_on` | – | – | Lambanın yanındaki küçük yazı (kapalıyken / açıkken) |
| `label_off` / `label_on` | – | – | Zincir düğmesinin erişilebilir adı |

Kartın içinde `data-step="1"` … `data-step="8"` ile işaretlenen öğeler kartın ardından sırayla
gelir. Fare kullanıcısı lambayı yakınca odak `[data-lamp-focus]` öğesine, yoksa ilk alana gider.

## Renkler ve boyut

`.lamp-room` üzerindeki CSS değişkenlerini kendi stil dosyanızda değiştirin:

```css
.lamp-room { --lamp:#ffd78a; --lamp-deep:#f3a74f; --wall:#09080a; --floor:#050405;
             --room-min-h:100vh; --card-w:400px; }
```

Sayfada üst/alt çubuk varsa `--room-min-h` değerini ona göre küçültün
(ör. `calc(100vh - 60px)`).

## Hazır sınıflar

`lamp-card-top`, `lamp-brand`, `lamp-logo`, `lamp-title` (`<em>` ile altın renkli ikinci satır),
`lamp-text`, `lamp-note` (uyarı/mesaj), `lamp-form`, `lamp-field`, `lamp-field-icon`, `lamp-eye`
(şifre göster/gizle, `aria-controls` = şifre alanının id'si), `lamp-btn`, `lamp-btn-quiet`.

## Erişilebilirlik

- Zincir gerçek bir `<button>`; `aria-controls` ve `aria-expanded` taşır.
- `prefers-reduced-motion` açıkken animasyonlar ve imleç ışığı kapanır.
- Dokunmatik ekranda lamba yakılınca klavye açılmasın diye alana odaklanılmaz.
- 820px altında lamba üstte, kart altta durur.

## Sürüm

1.0.0 — ilk sürüm.

## Lisans

MIT — bkz. [LICENSE](LICENSE).
