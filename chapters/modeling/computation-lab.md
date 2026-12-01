# 一段计算能验证什么，又会漏掉什么？

如果程序返回了五个例子，它找到的是最小的五个，还是运行到一半碰巧看见的五个？数值近似连续十次看起来一样，是因为已经很准，还是因为存储精度不够？先把这两个问题分开：离散搜索要说明**没漏过更早的候选**，实数计算则要给出**近似值与目标之间的误差依据**。下面各段 Python 代码可以独立运行。

## 先排好要找的东西，再枚举见证

要找正立方 $d^3=a^3+b^3+c^3$，如果把 $a,b,c$ 放在最外层循环，很难知道打印顺序。改成依次检查 $d=1,2,\ldots$，每个 $d$ 只问“有没有一种表示”。三项能任意换位，可以只找 $1\le a\le b\le c<d$；最后一个立方用精确的整数表查，不需要浮点开根。

~~~python
from itertools import count

def first_cubes(how_many):
    if not isinstance(how_many, int) or how_many < 0:
        raise ValueError("how_many must be a nonnegative integer")
    if how_many == 0:
        return []
    found = []
    for d in count(1):
        cubes = {i**3: i for i in range(1, d)}
        witness = next(((a, b, cubes[rest])
                        for a in range(1, d) for b in range(a, d)
                        if (rest := d**3 - a**3 - b**3) in cubes
                        and cubes[rest] >= b), None)
        if witness:
            found.append((d, witness))
            if len(found) == how_many:
                return found

print(first_cubes(5))
~~~

第一项是 $6^3=3^3+4^3+5^3$。程序为什么一定能继续找到？给这一组四个数同时乘一个正整数，就得到无限多不同的目标。重复的排列和同一个 $d$ 的其他表示不改变最先五个 $d$ 的次序。

如果问题换成“列出整段的素数”，给每个候选重新试除会一次又一次试相同的因数。用一张布尔表，遇到仍未划去的 $p$ 就把它的倍数划去，便是**埃拉托斯特尼筛法**。从 $p^2$ 开始划就够了：更小的合数倍数 $pk$ 已有比 $p$ 小的素因子；且每个合数有一个不超过其平方根的素因子。

~~~python
from math import isqrt

def sieve(limit):
    prime = [True] * (limit + 1)
    for i in range(min(2, limit + 1)):
        prime[i] = False
    for p in range(2, isqrt(limit) + 1):
        if prime[p]:
            for multiple in range(p*p, limit + 1, p):
                prime[multiple] = False
    return prime

print(sum(sieve(10**6)))
prime = sieve(2001)
print([(p, p+2) for p in range(2, 2000) if prime[p] and prime[p+2]])
~~~

第一行结果是 78498。找差为 2 的素数对时，题设若只限制较小者 $p<2000$，就要让表包含最大的候选 $p+2$；这是边界条件怎样影响计算的一例。

## 分母受限时，什么叫最接近？

给定目标实数 $x$，分母至多为 $N$。固定一个分母 $q$，只须比较 $qx$ 两侧的整数：更远的分子不可能胜出。对 $1\le q\le N$ 逐一比较即可理解“误差最小”的含义。当 $N$ 加一时，胜者不一定变；若只要十个不同答案，必须记下之前见过谁。

~~~python
from fractions import Fraction
from itertools import count
from math import sqrt

target = Fraction(sqrt(2))
seen = set()
for bound in count(1):
    best = target.limit_denominator(bound)
    if best not in seen:
        seen.add(best)
        print(bound, best)
        if len(seen) == 10:
            break
~~~

这里交给程序的是**浮点近似所表示的精确分数**。若继续无限制增加分母，终将得到这个分数本身。要比较真正的 $\sqrt2$ 到两个有理数 $r<s$ 的距离，比较 $\sqrt2$ 与中点 $(r+s)/2$ 即可；在两候选为正时，把中点平方与 2 比较，整个判断就可以用整数运算完成。

## 迭代为什么很快，何时可以停？

要算 $s>0$ 的平方根，试一个正的边长 $x$；另一边取 $s/x$ 就恰好有面积 $s$。两边一大一小，取平均 $y=(x+s/x)/2$ 再试。直接减掉真正的边长 $r=\sqrt s$ 得 $y-r=(x-r)^2/(2x)$：误差经过平方，从第二个估计开始始终位于根上方。只要 $x\ge r$，$s/x\le r\le x$，所以区间宽度 $x-s/x$ 给出看得见的误差界。

比较两种停法。从同样的 $x_0=1.4$ 出发，把 $x_n$ 和 $2/x_n$ 作为两个端点（从第一次更新起 $x_n\ge\sqrt2$）。若两端四舍至小数点后 $d$ 位相同，则中间真正的根必舍入为同一数。另一种常用停法是相邻两次估计相差小于 $10^{-d}$；它问的不是同一件事。这里所有估计都是有理数，Python 可以直接用整数的比来判断，从而连最后一位的认证也不必依赖额外工作精度。

~~~python
from fractions import Fraction

def heron_digits(digits):
    x = Fraction(7, 5)
    scale = 10**digits
    steps = 0
    small_step = same_rounding = None
    while small_step is None or same_rounding is None:
        steps += 1
        y = (x + 2/x) / 2
        if small_step is None and abs(y-x)*scale < 1:
            small_step = steps
        lower = round((2/y)*scale)
        upper = round(y*scale)
        if same_rounding is None and lower == upper:
            same_rounding = steps
            whole, tail = divmod(upper, scale)
            decimal = f"{whole}.{tail:0{digits}d}"
        x = y
    return small_step, same_rounding, decimal

for digits in (50, 100, 200):
    print(digits, *heron_digits(digits))
~~~

以初始值记第零步，按相邻差停依次是第 6、7、8 步；按两端小数舍入相同认证，依次在第 5、6、7 步就能判定。把位数翻倍只多做一步，正好与 $y-r=(x-r)^2/(2x)$ 的误差平方规律照应。若改用有限精度的数值库，则要提高工作精度；要进行同样的严格认证，还要保证下端向下、上端向上舍入。

## 画两条曲线，是在比较什么？

例如检验提丢斯–波得经验规律，先固定横轴的次序（含谷神星与冥王星），把同一位置的观测量与预测量都用天文单位 AU 表示。这里用轨道半长轴的近似值。若只保留最吻合的几个点，模型很容易显得异常准确。下面并列画出十组数据；海王星和冥王星处的差异一眼可见。代码需要 Matplotlib。[行星轨道数据](https://ssd.jpl.nasa.gov/planets/approx_pos.html) · [谷神星轨道数据](https://nssdc.gsfc.nasa.gov/planetary/factsheet/asteroidfact.html)

~~~python
import matplotlib.pyplot as plt

names = "Mercury Venus Earth Mars Ceres Jupiter Saturn Uranus Neptune Pluto".split()
observed = [0.39, 0.72, 1.00, 1.52, 2.77, 5.20, 9.54, 19.19, 30.07, 39.48]
predicted = [0.4] + [0.4 + 0.3 * 2**j for j in range(9)]
plt.plot(names, observed, "o-", label="Observed (AU)")
plt.plot(names, predicted, "s--", label="Predicted (AU)")
plt.xticks(rotation=35)
plt.legend()
plt.tight_layout()
plt.show()
~~~

再看由许多波叠加成的函数 $W(x)=\sum_{j\ge0}a^j\cos(\pi b^jx)$，其中 $0<a<1$，$b$ 是正奇整数。保留前 $N$ 项时，遗漏部分的绝对值对**所有** $x$ 都不超过 $a^N/(1-a)$。但采样误差与截断误差是两回事：最后一项波长仅 $2/b^{N-1}$，稀疏的横坐标无法显出它的波形。下列实验使用等距的有理采样点，用整数先把相位对整圈取余，避免巨大角度的浮点运算遮住图形。

~~~python
from math import cos, pi
import matplotlib.pyplot as plt

a, b, terms, grid = 0.3, 23, 100, 1000
positions = range(-2*grid, 2*grid + 1)
def sample(i):
    phase = i % (2*grid)
    amplitude, value = 1.0, 0.0
    for _ in range(terms):
        value += amplitude * cos(pi * phase/grid)
        amplitude *= a
        phase = phase * b % (2*grid)
    return value

plt.plot([i/grid for i in positions], [sample(i) for i in positions])
plt.show()
~~~

把网格步长减半或放大一个小区间，再与原图比较，才能分清采样点和函数本身。有限曲线可以显示越来越细的波纹；“每一点都没有导数”是关于极限的断言，单凭任意一次绘图都无法判定。

海伦迭代还可由当前切线的横截距导出。[牛顿法与数值微分](interpolation-quadrature.md)检验何时误差会近似平方减小，也给出在两个数之间一直往返的反例。
