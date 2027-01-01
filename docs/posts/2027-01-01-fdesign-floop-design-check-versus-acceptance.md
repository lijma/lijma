---
title: "AI 原型设计检查通过了，为什么业务验收仍然可能失败？"
slug: fdesign-floop-design-check-versus-acceptance
description: "虚构报表的两次版本演练：Fdesign 检查设计 tokens 和组件，真正打开导出的 CSV 才发现业务问题。用 Floop 版本反馈方式把原问题与复验关联。"
date: 2027-01-01
author: Marvin
categories:
  - AI工程
  - 产品交付
tags:
  - Fdesign
  - Floop
  - 客户验收
  - AI原型
---

假设 AI 刚做完一个报表原型，它在桌面和手机上都能正常展示，设计体系检查也通过了。客户却想问的是：我下载的报表，和页面上看到的是同一批数据吗？

用一个独立的虚构示例，我们来验证两件不同的事：设计一致性与业务功能是否达到验收要求。数据纯属虚构，测试在本地执行，不是真实客户项目。

<!-- more -->

## 一个不会在截图里暴露的错误

原型页面展示 2026 年 12 月的两条报告：

| 记录 | 日期 |
| --- | --- |
| R-101 | 2026-12-03 |
| R-102 | 2026-12-18 |

希望导出的 CSV 正好包含这两条。V1 的代码却把 11 月的 R-099 一起导出了。V2 修改导出范围，保持同样的页面设计与复用组件。

## 第一层：Fdesign 验证设计体系

在独立演示工作区使用现有 Fdesign CLI 创建 PRD、设计 tokens、组件与 journey，生成 CSS 后实际运行 token validate、component validate、journey check、prototype validate，并保存 v1/v2 两个快照。

两版均通过设计与结构检查，且生成的 tokens.css、组件 CSS、组件 JS 完全一致。PRD 仍为虚构示例草稿。**Fdesign 的检查并不证明导出的业务内容正确。**

[Fdesign 公开项目](https://github.com/lijma/fdesign)

## 第二层：确认实际业务结果

你可以打开[虚构练习 V1](https://lijma.github.io/lijma/examples/floop-fdesign-acceptance/v1/journey/report-review.html)，点击 Export CSV 并查看下载文件，再打开[修订版 V2](https://lijma.github.io/lijma/examples/floop-fdesign-acceptance/v2/journey/report-review.html) 重复操作。两个页面都只在浏览器本地生成虚构 CSV，不需要登录。

在隔离 Chromium 中实际执行了上述操作并读取下载文件。三个宽度都进行了相同的测试。

| 尺寸 | V1实际导出 | V2实际导出 |
| --- | --- | --- |
| 320 | 3 行（包含不在本轮范围的 11 月记录） | 2 行（仅12月） |
| 390 | 3 行 | 2 行 |
| 1280 | 3 行 | 2 行 |

V1 的业务验收不通过，V2 通过这个具体的本地测试。没有外部请求和真实数据；没有进行线上服务、真实手机或客户签署测试。即使一个自动化回归测试通过，也不能取代业务负责人确认。

## 第三层：怎样让这条问题回到原项目？

以下是这次演练的**模拟反馈记录**，不是 Floop 服务器生成的报告 ID：

- 演示问题编号：DEMO-EXPORT-1
- 原版本：V1；位置：December delivery report / Export CSV
- 实际：下载文件含三条，包含 11 月 R-099
- 期望：下载结果和页面的 12 月两条记录一致
- 修订版本：V2；实际复验：三尺寸本地独立浏览器测试全部符合期望
- 正式验收：未发生，真实客户/评审者未参与

对于实际项目，可以使用 [Floop 的网页版本评审指南](https://github.com/lijma/floop-server-doc#start-a-browser-review) 上传已授权的静态构建和资产，或登记固定部署 URL。请业务评审人选择本轮版本，明确指出错误。项目分享链接默认最新 ready 版本，复验时要明确选择版本；实时网页的动态数据仍可能变化。

实施人员可使用 [Floop CLI](https://github.com/lijma/floop-client#review-and-resolve) 读取原版本的报告编号及上下文，结合本地代码修正。确认新版本结果后，才按**原始版本及原始反馈ID**处理状态，业务负责人仍负责约定的正式验收。本文没有实际上传这两个构建或写入 Floop 项目，这部分是基于官方文档的方法说明，并非声称已完成线上闭环。

## 让交付更可验证

设计 Tokens 负责一致性，测试负责验证可复现行为，业务反馈定义正确目标。三者有不同的职责。

可以先读[一个项目的交付验收练习指南](https://lijma.github.io/lijma/examples/floop-delivery-pilot/)，或用[免费评审邀请模板](https://lijma.github.io/lijma/2026/12/31/website-client-review-invitation/)明确本轮应检查的场景。实际使用中，不上传真实客户敏感数据、凭证或未经授权的内部页面。

*内容标识：人工智能生成文本；示例及数据均为虚构，本文本地测试结果已验证。*
