# 把旋转写成能连乘的数

计算 $(1+i)^8$ 时逐次展开，实部与虚部会反复交叉。平面上 $1+i$ 的长度为 $\sqrt2$，方向角为 $\pi/4$。若能追踪连乘后的长度和方向，八次乘法或许只用两笔。把非零复数写成 $z=r(\cos\theta+i\sin\theta)$，$r=|z|$，角 $\theta$ 允许相差整圈；这叫极式。

将两份极式相乘。实部出现 $\cos\alpha\cos\beta-\sin\alpha\sin\beta$，虚部出现 $\sin\alpha\cos\beta+\cos\alpha\sin\beta$，恰是[和角公式](../geometry/angle-composition.md)。因此长度相乘、方向角相加。归纳得到棣莫弗公式 $z^n=r^n(\cos n\theta+i\sin n\theta)$，上例给 $16$。反过来开 $n$ 次根，长度取 $r^{1/n}$，角要取 $(\theta+2k\pi)/n$，$k=0,\ldots,n-1$；只把一个角除以 $n$ 会漏解。

为什么同一对三角函数也常写作 $e^{i\theta}$？以绝对收敛的幂级数定义复指数 $\exp z=\sum_{k\ge0}z^k/k!$ 后，令 $z=i\theta$，按奇偶项分开，正好得到余弦和正弦的[泰勒展开](../calculus/taylor.md)，故 $e^{i\theta}=\cos\theta+i\sin\theta$。**这个记号把转动的相加写成指数的相乘，而极式的乘法规律已经由三角恒等式独立说明。**

::: {.proof title="完整证明 · 欧拉公式中的两个无穷级数为何真的等于三角函数"}

对固定实数 $\theta$，当 $k+1>2|\theta|$ 时，$|\theta|^{k+1}/(k+1)!$ 至多是前一项的一半。尾项可由收敛的等比级数控制，故指数级数绝对收敛，可以将实、虚部分开求和。

正弦从零点起各阶导数按 $\sin,\cos,-\sin,-\cos$ 循环，余弦的导数也每四阶重复；绝对值均不超过一。把 $\theta$ 与 $0$ 代入[泰勒余项估计](../calculus/taylor.md)，各自的 $N$ 阶截断误差都至多为 $|\theta|^{N+1}/(N+1)!$，上面的等比估计说明这个数趋零。因此
$$\cos\theta=\sum_{j\ge0}(-1)^j\frac{\theta^{2j}}{(2j)!},\qquad
\sin\theta=\sum_{j\ge0}(-1)^j\frac{\theta^{2j+1}}{(2j+1)!}.$$
乘 $i$ 后把第二式加到第一式，恰得定义 $e^{i\theta}$ 的级数。有限阶导数对上给出候选展开，余项趋零才保证它在此角度取到原函数值。

:::
