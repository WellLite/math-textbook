# 三支刻度一起转，怎样量它们的速度？

在水平纸面上绕原点转动，经过时间 $t$ 后两根单位轴成了 $(\cos t,\sin t)$ 和 $(-\sin t,\cos t)$。对它们求导，第一根的速度恰好是第二根，第二根的速度恰好与第一根相反。每根都在变，但只需报出同一个转动速度就能描述两根的变化。三维里如何找回这份共同数据？

## 从一次转动的矩阵读出轴与角

先看固定时刻在三维中的正交矩阵 $Q$。因 $\det(Q-I)=\det Q\,\det(I-Q^{\mathsf T})=-\det Q\,\det(Q-I)$，当 $\det Q=1$ 时必有 $Qu=u$ 的单位向量。垂直 $u$ 的平面仍被保留，并且在其中保定向，所以其正交矩阵的第一列只能是 $(\cos\theta,\sin\theta)$，第二列由垂直、定向确定。于是 $Q$ 是绕 $u$ 的旋转，$\operatorname{tr} Q=1+2\cos\theta$。取平面内单位向量 $v$，则 $\sin\theta=(u\times v)\cdot Qv$ 决定相对轴向 $u$ 的符号。恒等变换没有唯一轴；转半周时无需区别角的正负。

若 $\det Q=-1$，对 $-Q$ 应用上面的结论，可找一支 $Qu=-u$ 的轴。在垂直它的平面上仍为二维转动。平面内也完全不动时，$Q$ 才是镜面反射，等价于 $\dim\ker(Q-I)=2$。只看行列式会把带平面内转动的**旋转反射**也算入。实际辨认一次复合时，先乘出矩阵，再检验固定空间，或在行列式为 $-1$ 的前提下检验迹是否为 $1$；镜面就是固定空间。例如 $Q(x,y,z)=(-y,x,-z)$ 的行列式为负，但平面仍转了四分之一周，再绕 $z$ 轴反转四分之一周才得到 $xy$ 镜面。

若装置只允许绕固定坐标轴转，仍能拼出任意保定向转动。约定 $R_x(s)(x,y,z)=(x,y\cos s-z\sin s,y\sin s+z\cos s)$，$R_y(t)e_x=(\cos t,0,\sin t)$、$R_y(t)e_z=(-\sin t,0,\cos t)$，且 $R_y$ 固定 $e_y$。先看 $v=Qe_x$。若要写成 $Q=R_x(\alpha)R_y(\beta)R_x(\gamma)$，最右一项不动 $e_x$，故 $v=(\cos\beta,-\sin\beta\sin\alpha,\sin\beta\cos\alpha)$。从第一坐标取 $\beta\in[0,\pi]$，当 $\sin\beta>0$ 时，由后两坐标的符号及大小唯一恢复 $\alpha$ 模 $2\pi$。剩下 $R_y(-\beta)R_x(-\alpha)Q$ 固定 $e_x$，在 $yz$ 平面读出旋转角 $\gamma$ 即可。若 $\beta=0$ 或 $\pi$，第一列已不能辨出 $\alpha$，可先固定 $\alpha=0$ 再读剩余的一角。这三个角是一套**欧拉角**；换轴序或转向约定，公式也随之改变。

## 两个相邻时刻的差

把活动的正交基 $e_1(t),e_2(t),e_3(t)$ 排成矩阵 $A(t)$ 的列。求导 $AA^{\mathsf T}=I$ 得 $A'A^{\mathsf T}+A(A')^{\mathsf T}=0$，所以 $\Omega=A'A^{\mathsf T}$ 的转置等于 $-\Omega$。又因 $A'=\Omega A$，每根基向量都服从同一个法则 $e_i'=\Omega e_i$。三维实斜对称矩阵的对角元为零，另外六项两两反号，恰能写成
$$
\begin{pmatrix}0&-\omega_3&\omega_2\\\omega_3&0&-\omega_1\\-\omega_2&\omega_1&0\end{pmatrix}.
$$
乘上任意 $v$ 就是 $\omega\times v$。这个 $\omega=(\Omega_{32},\Omega_{13},\Omega_{21})$ 称为**空间角速度**。若读的是 $A^{\mathsf T}A'$，得到的是同一转动在活动基中的矩阵。向量 $v=\sum c_ie_i$ 的真正速度为 $\sum c_i'e_i+\omega\times v$，所以只对读数求导会漏掉尺子自身在动的一项。

## 球面上的活动基

用极角 $\theta$ 和方位角 $\phi$ 标出指向单位球面的方向 $e_r=(\sin\theta\cos\phi,\sin\theta\sin\phi,\cos\theta)$。增加 $\theta$ 时的单位切向是 $e_\theta=(\cos\theta\cos\phi,\cos\theta\sin\phi,-\sin\theta)$；增加 $\phi$ 时圆的半径是 $\sin\theta$，除掉这一长度得到 $e_\phi=(-\sin\phi,\cos\phi,0)$。三支互相垂直且 $e_r\times e_\theta=e_\phi$。逐项求导、在这三支轴上分解，
$$
e_r'=\theta'e_\theta+\phi'\sin\theta\,e_\phi,\quad
e_\theta'=-\theta'e_r+\phi'\cos\theta\,e_\phi,\quad
e_\phi'=-\phi'(\sin\theta\,e_r+\cos\theta\,e_\theta).
$$
三个式子由同一向量 $\omega=\phi'\cos\theta\,e_r-\phi'\sin\theta\,e_\theta+\theta'e_\phi$ 作叉积得到。例如让 $\phi$ 固定，只增加 $\theta$，整组基果然绕 $e_\phi$ 转。两极的方位角没有唯一值，必须另外指定标架。

## 从速度恢复整个转动

二维转速恒为 $\omega$ 时，$A'=WA$，$W=\left(\begin{smallmatrix}0&-\omega\\\omega&0\end{smallmatrix}\right)$，初值 $A(0)=I$。连续积分使第 $k$ 项具有 $(tW)^k/k!$ 的形式。**矩阵指数**是这些项的和；例如用矩阵最大绝对行和作范数，乘积的范数不超过两个范数之积，故级数由标量指数级数控制，且可在有界时间区间逐项求导。这里 $W^2=-\omega^2 I$，偶次项合成余弦，奇次项合成正弦，正好回到二维旋转矩阵。对任意固定实斜对称 $W$，$A(t)=e^{tW}$ 满足同一微分方程。将 $A^{\mathsf T}A$ 求导得到 $A^{\mathsf T}(W^{\mathsf T}+W)A=0$，故从初始值 $I$ 起始终正交。
