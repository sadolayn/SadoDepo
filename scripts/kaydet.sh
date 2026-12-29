#!/usr/bin/env bash
# GitHub görevlerinin ortak "kaydet ve gönder" adımı (27 Aralık 2026).
# Kullanım: bash scripts/kaydet.sh "Commit mesajı" dosya1 [dosya2 …]
#
# Neden: görevler aynı anda çalışınca gönderme reddediliyor ya da aynı dosyada çakışma çıkıyordu; GitHub'a bir an
# ulaşılamadığında da taze veri kayboluyordu (18 ve 23 Aralık "Piyasa verisi" hataları). Gönderme artık birkaç kez denenir.
# Çakışma olursa yalnızca bu görevin değiştirdiği dosyalar bu turun taze hâliyle yazılır, öteki dosyalara dokunulmaz.
# Hepsi olmazsa adım kırmızı olur; sitede eski dosya kalır.
set -u
mesaj=$1; shift
git config user.name "sadolayn-bot"
git config user.email "actions@users.noreply.github.com"
for f in "$@"; do if [ -e "$f" ]; then git add -- "$f"; fi; done
git diff --cached --quiet && { echo "Değişiklik yok"; exit 0; }
mapfile -t degisen < <(git diff --cached --name-only)

saglam() { # veri dosyaları açılabilir JSON mu (yarım yazılmış ya da birleştirmede bozulmuş dosya gönderilmesin)
  local f
  for f in "${degisen[@]}"; do
    case "$f" in *.json) python3 -m json.tool "$f" > /dev/null 2>&1 || { echo "::warning::$f bozuk"; return 1; } ;; esac
  done
}
saglam || { echo "::error::Bozuk veri dosyası gönderilmedi"; exit 1; }

taze=$(mktemp -d)
cp --parents -- "${degisen[@]}" "$taze" || exit 1
git commit -q -m "$mesaj" || exit 1
for bekle in 0 5 20 45; do
  sleep "$bekle"
  git fetch -q origin main || continue
  if ! git rebase -q origin/main > /dev/null 2>&1 || ! saglam; then
    git rebase --abort > /dev/null 2>&1
    echo "::notice::Aynı dosya bu sırada başka yerden de değişmiş; bu turun verisi yazılıyor: ${degisen[*]}"
    git reset -q --hard origin/main || exit 1
    cp -r "$taze"/. . && git add -- "${degisen[@]}"
    git diff --cached --quiet && exit 0
    git commit -q -m "$mesaj" || exit 1
  fi
  git push -q origin HEAD:main && exit 0
done
echo "::error::Veri alındı ama 4 denemede gönderilemedi: ${degisen[*]}"
exit 1
