# 一天跨过几次整点？

两个时段各占 $x,y$ 个小时，只记录每段中完整小时的数量，合起来是否等于总时段的完整小时数？$0.7+0.8$ 提醒我们，两个碎片也许足以凑出一个新小时。把 $x$ 写成整数和碎片 $\lfloor x\rfloor+\{x\}$。其中下取整 $\lfloor x\rfloor$ 是不超过 $x$ 的最大整数，分数部分 $\{x\}=x-\lfloor x\rfloor$ 总在 $[0,1)$。因而 $\lfloor x+y\rfloor-\lfloor x\rfloor-\lfloor y\rfloor$ 只可能是零或一，是否进位就看两碎片之和是否达到一。

负数也得按同一定义走。$\lfloor-0.3\rfloor=-1$，碎片为 $0.7$。向上取整 $\lceil x\rceil$ 是不小于 $x$ 的最小整数，满足 $\lceil x\rceil=-\lfloor-x\rfloor$。

例如解 $\lfloor2x\rfloor=3$，把符号还原为两道门槛 $3\le2x<4$，得 $3/2\le x<2$。再如在 $[0,2)$ 上求 $\lfloor x\rfloor+\lfloor2x\rfloor$，只需在 $0,1/2,1,3/2$ 处分段，各段的值依次为 $0,1,3,4$。**分段点由输入何时碰到整数决定，开闭端点决定整点那一刻算在哪段。**

为什么上、下取整能互换？设 $n=\lfloor-x\rfloor$，定义给出 $n\le-x<n+1$。乘以 $-1$ 并倒转方向，得 $-n-1<x\le-n$；所以 $-n$ 正是大于等于 $x$ 的最小整数，即 $\lceil x\rceil=-\lfloor-x\rfloor$，包括 $x$ 本为整数时。

## 竞赛例题：第一个越过整数的时刻

IMO 2024 候选题 A1 要找出全部这样的实数 $\alpha$：对每个正整数 $n$，前 $n$ 项之和 $S_n=\sum_{k=1}^n\lfloor k\alpha\rfloor$ 都是 $n$ 的整数倍。[原题](https://www.imo-official.org/assets/documents/problems/2024/IMO2024SL.pdf#page=5)

若 $\alpha=2m$ 是偶整数，$S_n=2m(1+\cdots+n)=mn(n+1)$，确实满足题意。要排除其他实数，毋须算出整串和，我们可以找出一个具体下标：从零或从偶整数的刻度出发，直到取整的偏差第一次改变。为什么可以只看 $0$ 到 $2$ 的范围？给 $\alpha$ 增加 $2m$，第 $k$ 项恰增加整数 $2mk$，故整个和只增减 $n$ 的整数倍，能否被 $n$ 整除保持原样。

::: {.proof #proof-imo-2024-a1 title="完整证明 · 一个会使整除失败的下标"}

对任意实数 $\alpha$，取整数 $m=\lfloor\alpha/2\rfloor$，使 $x=\alpha-2m\in[0,2)$。$x=0$ 就回到偶整数。剩下的两段分别检查。

**若 $0<x<1$**，设 $n=\lceil1/x\rceil\ge2$。由 $(n-1)x<1\le nx<1+x<2$，前 $n-1$ 个 $\lfloor kx\rfloor$ 全为零，第 $n$ 个恰为一。于是 $S_n(x)=1$，不能被 $n$ 整除。这里选择“首次达到或超过一”的下标，因此 $1/x$ 恰为整数时也成立。

**若 $1\le x<2$**，令 $b=2-x\in(0,1]$。对任意整数 $k\ge1$ 有 $\lfloor kx\rfloor=2k-\lceil kb\rceil$。现在要找的是 $kb$ 首次**严格超过一**的下标，故取 $n=\lfloor 1/b\rfloor+1\ge2$。对 $1\le k<n$ 有 $0<kb\le1$，上取整全为一；而 $1<nb\le1+b\le2$，第 $n$ 项上取整为二。因此
$$S_n(x)=n(n+1)-\big((n-1)+2\big)\equiv-1\pmod n.$$
这同样不满足条件，包括 $x=1$ 的端点。两个区间已经排除所有非零余数，所以原题的全部解恰为 $\alpha\in 2\mathbb Z$。

:::
