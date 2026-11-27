// CFOP Trainer adapter for Cubench's GPL-3.0-or-later scramblers.
package com.cube.nanotimer;
public enum Options { INSTANCE;
 public enum BigCubesNotation { RUF, RWUWFW }
 public enum ClockNotation { UUdU_x_x, UUdd_ux_dx, URx_DRx_DLx }
 private BigCubesNotation big=BigCubesNotation.RWUWFW;
 private ClockNotation clock=ClockNotation.URx_DRx_DLx;
 public BigCubesNotation getBigCubesNotation(){return big;}
 public ClockNotation getClockNotation(){return clock;}
 public void configure(String bigValue,String clockValue){big="lower".equals(bigValue)?BigCubesNotation.RUF:BigCubesNotation.RWUWFW;clock="pins".equals(clockValue)?ClockNotation.UUdU_x_x:"ud".equals(clockValue)?ClockNotation.UUdd_ux_dx:ClockNotation.URx_DRx_DLx;}
}