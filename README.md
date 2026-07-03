# Code2Doc

静态前端版接口文档生成器。直接打开 `index.html` 即可使用，不需要安装依赖，也不需要后端服务。

已实现能力：

- 填写接口基础信息：请求方式、路径、名称、描述、`Content-Type`
- 粘贴 Java DTO / VO / Entity 源码并自动解析字段
- 识别常见注解：`@NotNull`、`@NotBlank`、`@Size`、`@Email`、`@JsonProperty`、`@JsonFormat`、`@ApiModelProperty`、`@Schema`、`@Column`、`@Comment`
- 自动提取 Path 参数、解析 Query DTO
- 通过 Entity 同名字段继承说明和约束
- 生成请求/响应字段表格与 JSON 示例
- 按“项目 / 模块 / 接口”三级结构保存到浏览器本地
- 暗色模式、嵌套结构折叠、复制 JSON、导出 HTML / Markdown / PDF

使用方式：

1. 打开 `index.html`
2. 在左侧填写接口信息
3. 粘贴请求 DTO、响应 VO、Entity 源码
4. 右侧会实时生成接口文档
5. 使用顶部按钮导出 HTML、Markdown 或 PDF
