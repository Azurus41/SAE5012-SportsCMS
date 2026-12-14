# Préparation de l'oral Docker (R508) — à lancer 5 minutes avant de passer, depuis la racine du dépôt :
#   powershell -ExecutionPolicy Bypass -File non-code\livrables\JLAS\oral\preparer-oral.ps1
# 1. vérifie que Docker répond ; 2. télécharge tout à l'avance ; 3. supprime les restes des répétitions.

Write-Host "1/3 Docker répond ?" -ForegroundColor Cyan
docker version --format "Client : {{.Client.Os}}  /  Serveur : {{.Server.Os}}"
if ($LASTEXITCODE -ne 0) { Write-Host "Lancer Docker Desktop et attendre « Engine running », puis relancer ce script." -ForegroundColor Red; exit 1 }

Write-Host "2/3 Téléchargement des images (aucun téléchargement pendant l'oral)" -ForegroundColor Cyan
docker pull -q nginx:alpine
docker pull -q alpine
docker compose --profile back pull -q

Write-Host "3/3 Nettoyage des répétitions" -ForegroundColor Cyan
docker compose --profile back down 2>$null
docker rm -f web web1 web2 a1 a2 serveur_web 2>$null | Out-Null
docker volume rm site 2>$null | Out-Null
docker network rm reseau 2>$null | Out-Null

Write-Host "Prêt. Ouvrir la fiche, le navigateur et le diaporama." -ForegroundColor Green
