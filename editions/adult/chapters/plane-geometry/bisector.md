# 到两点等距的点，为什么恰好组成垂直平分线？

给定两点 $A,B$，中点 $M$ 满足 $MA=MB$。若沿直线 $AB$ 向一侧偏离 $M$，到两个端点的距离就会发生相反的变化。改从垂直于 $AB$ 的方向离开中点会如何？要回答轨迹问题，需要证明所找到的点都满足条件，并排除其余所有点。

过 $M$ 作垂直于 $AB$ 的直线，称为线段 $AB$ 的**垂直平分线**。在其上取 $P\ne M$，连 $PA,PB$。三角形 $AMP,BMP$ 有 $AM=BM$，公共边 $MP$，两者夹角都是直角。由[边角边](congruence.md)，两三角形全等，故 $PA=PB$。中点本身也满足等距。

反过来设 $PA=PB$。若 $P$ 不在直线 $AB$ 上，$\triangle AMP$ 与 $\triangle BMP$ 又有 $AM=BM$ 和公共边 $MP$。三边对应相等给出 $\angle AMP=\angle BMP$。这两个角互补，因而均为直角，$P$ 在中垂线上。若 $P$ 在直线 $AB$ 上，内部只有中点等距，超出线段的点到两端的距离相差 $AB$。因而这种情形也没有遗漏。

**满足某一条件的全部点所成的集合称为轨迹。** 现在可以断言，到 $A,B$ 等距的轨迹恰是 $AB$ 的中垂线。若再要求到第三点 $C$ 的距离也相等，只需再加上 $AC$ 的中垂线条件。这正是[三点定圆](circumcircle.md)的出发点。

## 竞赛题：圆上哪一点同时到两对端点等距？

2024 年 IMO 候选题 G1 给出一个按边界顺序标记的圆内接四边形 $ABCD$，其中 $AC<BD<AD$，$\angle DBA<90^\circ$。在直线 $AD$ 的另一侧（相对于 $C$）构造两个点：从 $D$ 沿平行于 $AB$ 的方向走 $AC$ 的长度，得到 $E$；从 $A$ 沿平行于 $CD$ 的方向走 $BD$ 的长度，得到 $F$。求证 $BC$ 与 $EF$ 的中垂线交于原外接圆上。[官方题目，第 7 页](https://www.imo-official.org/assets/documents/problems/2024/IMO2024SL.pdf#page=9)

先只满足第一个条件。$BC$ 的中垂线穿过圆心，在圆上恰好给出两处弧中点。取不含 $A$ 的弧 $BC$ 的中点 $S$，它的直径对点记为 $T$。下面验证的是 $T$。两段指定的长度分别是原图的弦长 $AC,BD$，不妨想想能否把这两条弦**转到题目指定的方向**。在 $A,D$ 看弦 $BC$ 截到的是同一段弧，所需的两次转角恰好相同。

![圆心 O、弧中点 S 和直径对点 T。两条虚线经过 T，分别通向 BC 与 EF 的中点。](../../../../chapters/plane-geometry/figures/imo-2024-g1.svg)

::: {#proof-imo-2024-g1 .proof title="完整解答 · 用同一次旋转比较 TE 与 TF"}

设圆心为 $O$，把从 $A$ 经 $B,C$ 到 $D$ 的绕行方向定为正。绕 $O$ 将 $B$ 转到 $S$ 的旋转记为 $R$，正转角为 $\theta$，它也将 $S$ 转到 $C$。因为所取弧 $BC$ 的度数为 $2\theta$，由[圆周角定理](inscribed-angle.md)，$\angle BAC=\angle BDC=\theta$，且 $0<\theta<180^\circ$。

看有方向的线段。将 $\overrightarrow{CA}$ 沿负向转 $\theta$（即施行逆旋转 $R^{-1}$），它的方向变成 $\overrightarrow{BA}$；将 $\overrightarrow{BD}$ 正转 $\theta$，它的方向变成 $\overrightarrow{CD}$。可沿四边形的正向核对：在 $A$ 从 $AB$ 转向 $AC$，在 $D$ 从 $DB$ 转向 $DC$，两者都是正转 $\theta$；同时反向的两支箭头转角不变。由于 $B,C$ 都在 $AD$ 同侧，$\overrightarrow{BA}$ 与 $\overrightarrow{CD}$ 都指向题目要求的另一侧。旋转保持长度，所以
$$\overrightarrow{DE}=R^{-1}(\overrightarrow{CA}),\qquad
  \overrightarrow{AF}=R(\overrightarrow{BD}).$$

以 $O$ 为原点，用小写字母表示位置向量。$R(b)=s,\ R^{-1}(c)=s,\ t=-s$，所以上两式可写为 $e=d+R^{-1}(a)-s$，$f=a+R(d)-s$。减去 $t$ 后，弧中点的向量消失了：
$$\overrightarrow{TE}=d+R^{-1}(a),\qquad
  \overrightarrow{TF}=a+R(d)=R(\overrightarrow{TE}).$$
最后一个等号可由旋转保持向量加法得到：把首尾相接的两支箭头整体转过同一个角，它们的和也转过同一个角。因此 $TE=TF$。关于直径 $ST$ 反射会交换 $B,C$，故 $TB=TC$。这样就已经找到了要求的公共点。

还需保证两条中垂线确实存在、且只有一个交点。若 $E=F$，最后一式会使 $\overrightarrow{TE}$ 成为非零角旋转下的固定向量，只能是零。于是 $d=-R^{-1}(a)$，即 $R^{-1}(A)$ 与 $D$ 是直径对点。然而，不含 $B$ 的弧 $AD$ 度数为 $2\angle DBA<180^\circ$；从 $A$ 经 $B,C$ 到 $D$ 正向绕过的角度因而严格介于 $180^\circ$ 和 $360^\circ$。从 $R^{-1}(A)$ 先转到 $A$，再照此绕到 $D$，总转角严格介于 $180^\circ$ 和 $540^\circ$。这之间没有奇数倍的半周，不可能到达直径对点，故 $E\ne F$。

最后，取关于 $AD$ 的中垂线的反射 $J$。其轴经过 $O$，它交换 $a,d$，也把正转变为反转，即 $J R^{-1}=R J$。故 $J(d+R^{-1}(a))=a+R(d)$。从 $T$ 出发的两支箭头于是还关于一条平行于这根轴的直线对称；它们的端点 $E,F$ 不同，故 $EF\parallel AD$。若 $BC$ 也平行于 $AD$，两条平行弦将有同一中垂线，关于它反射会同时交换 $A,D$ 和 $B,C$，从而使 $AC=DB$，与已知矛盾。故 $BC$ 与 $EF$ 的中垂线方向不同，只相交于 $T$。

:::
