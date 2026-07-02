#!/usr/bin/env python3
"""
╔══════════════════════════════════════════════════════════╗
║           GLOSSA — ONE-CLICK DEPLOY SCRIPT               ║
║                                                          ║
║  Запуск: python deploy.py                                ║
║                                                          ║
║  Что делает:                                             ║
║  1. Проверяет что Docker установлен                      ║
║  2. Проверяет .env.prod файл                             ║
║  3. Проверяет/создаёт SSH соединение                     ║
║  4. Загружает файлы на сервер                            ║
║  5. Запускает Docker Compose на сервере                  ║
║  6. Проверяет что всё работает                           ║
╚══════════════════════════════════════════════════════════╝
"""

import os
import sys
import subprocess
import shutil
import time
from pathlib import Path

# ── Цвета для вывода ──────────────────────────────────────────────────
GREEN  = "\033[92m"
YELLOW = "\033[93m"
RED    = "\033[91m"
BLUE   = "\033[94m"
BOLD   = "\033[1m"
RESET  = "\033[0m"

def ok(msg):    print(f"{GREEN}  ✓ {msg}{RESET}")
def warn(msg):  print(f"{YELLOW}  ⚠ {msg}{RESET}")
def err(msg):   print(f"{RED}  ✗ {msg}{RESET}")
def info(msg):  print(f"{BLUE}  → {msg}{RESET}")
def header(msg):print(f"\n{BOLD}{BLUE}{'═'*55}{RESET}\n{BOLD}  {msg}{RESET}\n{BOLD}{BLUE}{'═'*55}{RESET}")

def run(cmd, check=True, capture=False, cwd=None):
    """Запускает команду. Если capture=True, возвращает вывод."""
    if capture:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, cwd=cwd)
        return result.stdout.strip(), result.returncode
    else:
        result = subprocess.run(cmd, shell=True, cwd=cwd)
        if check and result.returncode != 0:
            err(f"Команда завершилась с ошибкой: {cmd}")
            sys.exit(1)
        return None, result.returncode

# ══════════════════════════════════════════════════════════
#  КОНФИГУРАЦИЯ — ЗАПОЛНИ ПЕРЕД ЗАПУСКОМ
# ══════════════════════════════════════════════════════════

CONFIG = {
    # IP или домен твоего сервера
    "server_ip": "171.22.174.50",

    # SSH пользователь (обычно root или ubuntu)
    "ssh_user": "magajan",

    # Путь к твоему SSH ключу (или None если логинишься по паролю)
    # Пример: "/Users/username/.ssh/id_rsa"  или  "C:/Users/username/.ssh/id_rsa"
    "ssh_key": None,

    # Папка НА СЕРВЕРЕ где будет лежать проект
    "server_path": "/opt/glossa",

    # Папка ТВОЕГО ПРОЕКТА (где лежит этот файл)
    "project_dir": Path(__file__).parent,
}

# ══════════════════════════════════════════════════════════

def step1_check_local():
    """Шаг 1: Проверяем локальную машину"""
    header("ШАГ 1 — Проверка локальной машины")

    # Docker
    docker_path = shutil.which("docker")
    if not docker_path:
        err("Docker не найден! Установи Docker Desktop с https://docker.com/")
        sys.exit(1)
    ok("Docker найден")

    # docker compose
    out, code = run("docker compose version", capture=True)
    if code != 0:
        out, code = run("docker-compose version", capture=True)
        if code != 0:
            err("docker compose не найден. Обнови Docker Desktop до последней версии.")
            sys.exit(1)
    ok("Docker Compose найден")

    # SSH
    ssh_path = shutil.which("ssh")
    if not ssh_path:
        err("SSH не найден!")
        if sys.platform == "win32":
            warn("Установи Git for Windows (https://git-scm.com) или включи OpenSSH в Windows")
        sys.exit(1)
    ok("SSH найден")

    # rsync / scp
    rsync_path = shutil.which("rsync")
    if rsync_path:
        ok("rsync найден (быстрая загрузка)")
        CONFIG["use_rsync"] = True
    else:
        warn("rsync не найден, буду использовать scp")
        CONFIG["use_rsync"] = False

def step2_check_env():
    """Шаг 2: Проверяем .env.prod"""
    header("ШАГ 2 — Проверка конфигурации")

    env_file = CONFIG["project_dir"] / ".env.prod"
    if not env_file.exists():
        err(f".env.prod не найден в {CONFIG['project_dir']}")
        info("Создай файл .env.prod рядом с deploy.py и заполни переменные")
        sys.exit(1)

    # Читаем .env.prod
    env_content = env_file.read_text()
    problems = []

    if "ЗАМЕНИ_НА_СВОЙ_СЕКРЕТНЫЙ_КЛЮЧ" in env_content:
        problems.append("SECRET_KEY не заменён!")
    if "твой-домен.com" in env_content:
        problems.append("ALLOWED_HOSTS содержит пример — замени на свой IP/домен")
    if "ЗАМЕНИ" in env_content or "твой" in env_content:
        problems.append("В .env.prod есть незаполненные поля")

    if problems:
        err("Проблемы в .env.prod:")
        for p in problems:
            warn(f"  • {p}")
        print(f"\n  Открой файл: {env_file}")
        print("  Заполни все поля и запусти deploy.py снова")
        sys.exit(1)

    ok(".env.prod заполнен")

    # Проверяем SECRET_KEY
    for line in env_content.split('\n'):
        if line.startswith('SECRET_KEY='):
            key = line.split('=', 1)[1].strip()
            if len(key) < 40:
                warn("SECRET_KEY слишком короткий (рекомендуется 50+ символов)")
            else:
                ok(f"SECRET_KEY: длина {len(key)} символов ✓")

def step3_test_ssh():
    """Шаг 3: Проверяем SSH соединение"""
    header("ШАГ 3 — Проверка SSH соединения")

    ssh_cmd = _ssh_cmd("echo 'SSH_OK'")
    info(f"Подключаюсь к {CONFIG['ssh_user']}@{CONFIG['server_ip']}...")
    out, code = run(ssh_cmd, capture=True)

    if code != 0 or "SSH_OK" not in out:
        err(f"Не могу подключиться к {CONFIG['server_ip']}")
        print("\n  Возможные причины:")
        print("  1. Неверный IP в CONFIG['server_ip']")
        print("  2. Неверный пользователь в CONFIG['ssh_user']")
        print("  3. SSH ключ не указан или неверный")
        print("  4. Сервер не отвечает")
        print(f"\n  Попробуй вручную: ssh {CONFIG['ssh_user']}@{CONFIG['server_ip']}")
        sys.exit(1)

    ok(f"SSH соединение с {CONFIG['server_ip']} работает")

    # Проверяем Docker на сервере
    out, code = run(_ssh_cmd("docker --version"), capture=True)
    if code != 0:
        warn("Docker не установлен на сервере. Устанавливаю...")
        _install_docker_on_server()
    else:
        ok(f"Docker на сервере: {out.strip()}")

    # Создаём папку на сервере
    run(_ssh_cmd(f"mkdir -p {CONFIG['server_path']}"))
    ok(f"Папка {CONFIG['server_path']} готова")

def _install_docker_on_server():
    """Устанавливает Docker на удалённый сервер (Ubuntu/Debian)"""
    info("Устанавливаю Docker на сервер...")
    install_cmd = """
        curl -fsSL https://get.docker.com | sh &&
        systemctl enable docker &&
        systemctl start docker
    """
    run(_ssh_cmd(install_cmd))
    ok("Docker установлен на сервере")

def step4_upload_files():
    """Шаг 4: Загружаем файлы на сервер"""
    header("ШАГ 4 — Загрузка файлов на сервер")

    project_dir = str(CONFIG["project_dir"])
    server = f"{CONFIG['ssh_user']}@{CONFIG['server_ip']}"
    server_path = CONFIG["server_path"]
    ssh_key_opt = f"-i {CONFIG['ssh_key']}" if CONFIG.get("ssh_key") else ""

    # Файлы которые ИСКЛЮЧАЕМ из загрузки (тяжёлые, не нужны)
    excludes = [
        ".git/",
        "Backend/.venv/",
        "Backend/venv/",
        "Backend/__pycache__/",
        "Backend/*.pyc",
        "Backend/db.sqlite3",
        "Frontend/node_modules/",
        "Frontend/.next/",
        "content/EF4*",          # PDF учебник — не нужен на сервере
        "*.log",
    ]

    info(f"Загружаю проект на {server}:{server_path}")
    info("(первый раз может занять 3-5 минут)")

    if CONFIG.get("use_rsync"):
        exclude_flags = " ".join(f"--exclude='{e}'" for e in excludes)
        rsync_cmd = (
            f"rsync -avz --progress "
            f"{ssh_key_opt and f'-e \"ssh {ssh_key_opt}\"'} "
            f"{exclude_flags} "
            f"{project_dir}/ "
            f"{server}:{server_path}/"
        )
        run(rsync_cmd)
    else:
        # Используем tar + ssh
        exclude_flags = " ".join(f"--exclude='{e}'" for e in excludes)
        info("Создаю архив проекта...")
        archive = "/tmp/glossa_deploy.tar.gz"
        run(f"tar czf {archive} {exclude_flags} -C {Path(project_dir).parent} {Path(project_dir).name}")
        info("Загружаю архив на сервер...")
        run(f"scp {ssh_key_opt} {archive} {server}:/tmp/glossa_deploy.tar.gz")
        info("Распаковываю на сервере...")
        run(_ssh_cmd(
            f"mkdir -p {server_path} && "
            f"tar xzf /tmp/glossa_deploy.tar.gz -C {Path(server_path).parent} && "
            f"rm /tmp/glossa_deploy.tar.gz"
        ))
        os.remove(archive)

    ok("Файлы загружены")

def step5_deploy():
    """Шаг 5: Запускаем Docker Compose на сервере"""
    header("ШАГ 5 — Запуск Docker Compose")

    sp = CONFIG["server_path"]

    info("Останавливаю старые контейнеры (если есть)...")
    run(_ssh_cmd(f"cd {sp} && docker compose down 2>/dev/null || true"))

    info("Собираю Docker образы (первый раз ~10-15 минут)...")
    run(_ssh_cmd(f"cd {sp} && docker compose build --no-cache"))

    info("Запускаю все сервисы...")
    run(_ssh_cmd(f"cd {sp} && docker compose up -d"))

    info("Жду запуска (30 секунд)...")
    time.sleep(30)

    ok("Docker Compose запущен")

def step6_verify():
    """Шаг 6: Проверяем что всё работает"""
    header("ШАГ 6 — Проверка работоспособности")

    sp = CONFIG["server_path"]
    ip = CONFIG["server_ip"]

    # Статус контейнеров
    info("Статус контейнеров:")
    out, _ = run(_ssh_cmd(f"cd {sp} && docker compose ps"), capture=True)
    print(out)

    # Проверяем ответ сайта
    info(f"Проверяю http://{ip}/...")
    time.sleep(5)

    out, code = run(
        f'curl -s -o /dev/null -w "%{{http_code}}" --connect-timeout 10 http://{ip}/',
        capture=True
    )

    if code == 0 and out in ("200", "301", "302"):
        ok(f"Сайт отвечает! Код: {out}")
    else:
        warn(f"Сайт ещё не отвечает (код: {out}). Подожди ещё минуту и зайди на http://{ip}/")

    # API проверка
    out, code = run(
        f'curl -s -o /dev/null -w "%{{http_code}}" --connect-timeout 10 http://{ip}/api/subscriptions/plans/',
        capture=True
    )
    if code == 0 and out in ("200", "301"):
        ok(f"API работает! /api/subscriptions/plans/ → {out}")
    else:
        warn(f"API пока не отвечает → код {out}")

    # Логи если что-то не так
    print()
    info("Последние логи backend:")
    run(_ssh_cmd(f"cd {sp} && docker compose logs backend --tail=20"))

def _ssh_cmd(remote_cmd):
    """Собирает SSH команду с нужными параметрами"""
    key_opt = f"-i {CONFIG['ssh_key']}" if CONFIG.get("ssh_key") else ""
    return (
        f"ssh -o StrictHostKeyChecking=no "
        f"{key_opt} "
        f"{CONFIG['ssh_user']}@{CONFIG['server_ip']} "
        f'"{remote_cmd}"'
    )

def show_help():
    """Показывает инструкцию после деплоя"""
    ip = CONFIG["server_ip"]
    sp = CONFIG["server_path"]
    user = CONFIG["ssh_user"]

    print(f"""
{BOLD}{GREEN}
╔══════════════════════════════════════════════════════════╗
║              ДЕПЛОЙ ЗАВЕРШЁН УСПЕШНО!                   ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  🌐  Сайт:    http://{ip:<32}║
║  🔧  API:     http://{ip}/api/docs/        ║
║  👑  Admin:   http://{ip}/admin/           ║
║                                                          ║
╠══════════════════════════════════════════════════════════╣
║  ПОЛЕЗНЫЕ КОМАНДЫ (на сервере):                          ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Просмотр логов:                                         ║
║  ssh {user}@{ip}                          ║
║  cd {sp}                              ║
║  docker compose logs -f               (все логи)         ║
║  docker compose logs -f backend       (только бэкенд)    ║
║  docker compose logs -f frontend      (только фронтенд)  ║
║                                                          ║
║  Перезапуск:                                             ║
║  docker compose restart               (все)              ║
║  docker compose restart backend       (только бэкенд)    ║
║                                                          ║
║  Создать суперпользователя:                              ║
║  docker compose exec backend python manage.py            ║
║         createsuperuser                                  ║
║                                                          ║
║  Обновить проект (после изменений):                      ║
║  python deploy.py                     (запусти снова)    ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
{RESET}""")

# ══════════════════════════════════════════════════════════
#  ГЛАВНАЯ ФУНКЦИЯ
# ══════════════════════════════════════════════════════════

def main():
    print(f"""
{BOLD}{BLUE}
╔══════════════════════════════════════════════════════════╗
║          GLOSSA — АВТОМАТИЧЕСКИЙ ДЕПЛОЙ                  ║
╚══════════════════════════════════════════════════════════╝{RESET}
""")

    # Проверяем что CONFIG заполнен
    if CONFIG["server_ip"] == "171.22.174.50":
        warn("Используется IP из настроек по умолчанию.")
        ans = input("  Это правильный IP твоего сервера? [y/N]: ").strip().lower()
        if ans != 'y':
            print(f"\n  Открой файл deploy.py и замени CONFIG['server_ip'] на IP твоего сервера")
            sys.exit(0)

    if CONFIG["ssh_key"] is None:
        warn("SSH ключ не указан, будет запрошен пароль при подключении")
        print("  (Если хочешь без пароля — укажи путь к ключу в CONFIG['ssh_key'])")

    print()
    ans = input(f"  Деплоить на {CONFIG['server_ip']}? [y/N]: ").strip().lower()
    if ans != 'y':
        print("  Отменено.")
        sys.exit(0)

    try:
        step1_check_local()
        step2_check_env()
        step3_test_ssh()
        step4_upload_files()
        step5_deploy()
        step6_verify()
        show_help()
    except KeyboardInterrupt:
        print(f"\n{YELLOW}  Прервано пользователем.{RESET}")
        sys.exit(1)

if __name__ == "__main__":
    main()
