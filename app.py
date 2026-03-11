import random
import tkinter as tk
from dataclasses import dataclass
from datetime import datetime


@dataclass
class PetState:
    name: str = "咕咕嘎嘎"
    hunger: int = 60
    energy: int = 70
    mood: int = 65
    coins: int = 20
    status: str = "准备和你一起玩！"

    def clamp(self) -> None:
        self.hunger = max(0, min(100, self.hunger))
        self.energy = max(0, min(100, self.energy))
        self.mood = max(0, min(100, self.mood))
        self.coins = max(0, self.coins)


class DesktopPetApp:
    def __init__(self, root: tk.Tk) -> None:
        self.root = root
        self.root.title("咕咕嘎嘎 · 桌面宠物")
        self.root.geometry("420x560")
        self.root.configure(bg="#f8fafc")
        self.root.resizable(False, False)

        self.state = PetState()
        self.working_ticks_left = 0
        self.sleeping_ticks_left = 0

        self._build_ui()
        self._tick()

    def _build_ui(self) -> None:
        title = tk.Label(
            self.root,
            text="🐥 咕咕嘎嘎电子宠物",
            font=("Microsoft YaHei", 18, "bold"),
            bg="#f8fafc",
            fg="#1f2937",
        )
        title.pack(pady=(16, 8))

        self.pet_face = tk.Label(
            self.root,
            text="(•̀ᴗ•́)و ̑̑",
            font=("Microsoft YaHei", 40, "bold"),
            bg="#fff7ed",
            fg="#b45309",
            width=10,
            height=2,
            relief="ridge",
            bd=3,
        )
        self.pet_face.pack(pady=10)

        self.status_label = tk.Label(
            self.root,
            text="",
            wraplength=360,
            font=("Microsoft YaHei", 11),
            bg="#f8fafc",
            fg="#334155",
            justify="center",
        )
        self.status_label.pack(pady=(4, 12))

        panel = tk.Frame(self.root, bg="#f8fafc")
        panel.pack(fill="x", padx=22)

        self.hunger_var = tk.StringVar()
        self.energy_var = tk.StringVar()
        self.mood_var = tk.StringVar()
        self.coin_var = tk.StringVar()
        self.time_var = tk.StringVar()

        for txt_var in [self.hunger_var, self.energy_var, self.mood_var, self.coin_var, self.time_var]:
            tk.Label(
                panel,
                textvariable=txt_var,
                anchor="w",
                font=("Consolas", 11),
                bg="#f8fafc",
                fg="#0f172a",
            ).pack(fill="x", pady=2)

        btn_area = tk.Frame(self.root, bg="#f8fafc")
        btn_area.pack(fill="x", padx=22, pady=14)

        buttons = [
            ("🍚 吃饭", self.feed),
            ("😴 睡觉", self.sleep),
            ("💼 打工", self.work),
            ("🎮 休闲", self.relax),
            ("🧹 打理", self.clean),
        ]

        for i, (txt, cmd) in enumerate(buttons):
            btn = tk.Button(
                btn_area,
                text=txt,
                command=cmd,
                font=("Microsoft YaHei", 11, "bold"),
                bg="#e2e8f0",
                activebackground="#cbd5e1",
                fg="#1e293b",
                relief="flat",
                pady=8,
                cursor="hand2",
            )
            btn.grid(row=i // 2, column=i % 2, sticky="ew", padx=6, pady=6)

        btn_area.grid_columnconfigure(0, weight=1)
        btn_area.grid_columnconfigure(1, weight=1)

        hint = tk.Label(
            self.root,
            text="提示：每隔几秒状态会自然变化，记得照顾你的宠物哦～",
            font=("Microsoft YaHei", 10),
            bg="#f8fafc",
            fg="#64748b",
        )
        hint.pack(pady=(8, 0))

        self._refresh_ui()

    def _refresh_ui(self) -> None:
        self.state.clamp()
        self.hunger_var.set(f"饱腹值 Hunger : {self.state.hunger:>3}/100")
        self.energy_var.set(f"精力值 Energy : {self.state.energy:>3}/100")
        self.mood_var.set(f"心情值 Mood   : {self.state.mood:>3}/100")
        self.coin_var.set(f"金币   Coins  : {self.state.coins:>3}")
        self.time_var.set(f"当前时间 Time : {datetime.now().strftime('%H:%M:%S')}")
        self.status_label.config(text=self.state.status)

        if self.state.mood >= 70:
            self.pet_face.config(text=random.choice(["(•̀ᴗ•́)و ̑̑", "٩(◕‿◕｡)۶", "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧"]))
        elif self.state.energy <= 20:
            self.pet_face.config(text="(￣o￣) . z Z")
        elif self.state.hunger <= 20:
            self.pet_face.config(text="(っ˘̩╭╮˘̩)っ")
        else:
            self.pet_face.config(text=random.choice(["(•ө•)", "(｡•̀ᴗ-)✧", "(•‿•)"]))

    def _tick(self) -> None:
        # 被动状态变化
        self.state.hunger -= 2
        self.state.energy -= 1

        if self.working_ticks_left > 0:
            self.working_ticks_left -= 1
            self.state.status = "正在认真打工中…努力赚金币！"
            self.state.coins += 2
            self.state.energy -= 3
            self.state.hunger -= 2
            self.state.mood -= 1

        if self.sleeping_ticks_left > 0:
            self.sleeping_ticks_left -= 1
            self.state.status = "呼噜呼噜…正在补觉恢复精力。"
            self.state.energy += 5
            self.state.hunger -= 1

        if self.state.hunger < 25:
            self.state.mood -= 2
        if self.state.energy < 25:
            self.state.mood -= 2

        if self.state.hunger <= 0:
            self.state.status = "我好饿呀，快给我吃饭 T_T"
        elif self.state.energy <= 0:
            self.state.status = "我累坏了，需要睡觉恢复。"

        self._refresh_ui()
        self.root.after(3000, self._tick)

    def feed(self) -> None:
        if self.state.coins < 3:
            self.state.status = "金币不够买饭啦，先去打工赚点钱。"
        else:
            self.state.coins -= 3
            self.state.hunger += 30
            self.state.mood += 8
            self.state.status = "香喷喷的一餐！咕咕嘎嘎吃饱啦。"
        self._refresh_ui()

    def sleep(self) -> None:
        self.sleeping_ticks_left = 4
        self.working_ticks_left = 0
        self.state.status = "准备睡觉，接下来会持续恢复精力。"
        self._refresh_ui()

    def work(self) -> None:
        if self.state.energy < 20:
            self.state.status = "精力不足，先休息再打工吧。"
        else:
            self.working_ticks_left = 4
            self.sleeping_ticks_left = 0
            self.state.status = "开始打工啦，辛苦但会赚金币。"
        self._refresh_ui()

    def relax(self) -> None:
        self.state.mood += 18
        self.state.energy -= 8
        self.state.hunger -= 6
        self.state.status = random.choice(
            [
                "一起玩游戏，心情大好！",
                "晒太阳散步中，惬意～",
                "看了搞笑视频，笑到打鸣！",
            ]
        )
        self._refresh_ui()

    def clean(self) -> None:
        self.state.mood += 10
        self.state.status = "整理羽毛和小窝，感觉清爽多了！"
        self._refresh_ui()


def main() -> None:
    root = tk.Tk()
    DesktopPetApp(root)
    root.mainloop()


if __name__ == "__main__":
    main()
