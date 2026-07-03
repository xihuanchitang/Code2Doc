(function () {
  const STORAGE_KEY = "code2doc.savedDocs.v1";

  const SAMPLE_INPUT = {
    projectName: "示例项目",
    moduleName: "用户模块",
    httpMethod: "POST",
    apiPath: "/api/user/{id}/info",
    apiName: "获取用户详细信息",
    apiDescription: "根据用户ID查询用户详情、角色信息和订单摘要。",
    contentType: "application/json",
    responseWrapper: "data",
    headersInput: [
      "Authorization | Bearer <token> | 是 | 用户认证令牌",
      "X-Trace-Id | trace-001 | 否 | 链路追踪ID"
    ].join("\n"),
    errorCodesInput: [
      "400 | 请求参数校验失败",
      "404 | 用户不存在",
      "500 | 服务器内部错误"
    ].join("\n"),
    queryCode: [
      "/** 用户查询参数 */",
      "public class UserInfoQueryDTO {",
      "    @NotNull",
      "    @ApiModelProperty(value = \"租户ID\", example = \"1001\")",
      "    private Long tenantId;",
      "}"
    ].join("\n"),
    requestCode: [
      "/**",
      " * 用户信息请求DTO",
      " */",
      "public class UserInfoDTO {",
      "    @NotNull(message = \"用户ID不能为空\")",
      "    @JsonProperty(\"user_id\")",
      "    private Long userId;",
      "",
      "    @NotBlank",
      "    @Size(max = 50, message = \"姓名长度不超过50\")",
      "    private String name;",
      "",
      "    @Email",
      "    private String email;",
      "",
      "    @JsonFormat(pattern = \"yyyy-MM-dd\")",
      "    private Date birthday;",
      "",
      "    private Integer age;",
      "}"
    ].join("\n"),
    responseCode: [
      "/**",
      " * 用户信息响应VO",
      " */",
      "public class UserInfoVO {",
      "    @JsonProperty(\"user_id\")",
      "    private Long userId;",
      "",
      "    @ApiModelProperty(value = \"用户姓名\", example = \"张三\")",
      "    private String name;",
      "",
      "    private String email;",
      "    private String birthday;",
      "    private Integer age;",
      "",
      "    @JsonProperty(\"role_info\")",
      "    private RoleDTO roleInfo;",
      "",
      "    @JsonProperty(\"order_list\")",
      "    private List<OrderDTO> orderList;",
      "}",
      "",
      "public class RoleDTO {",
      "    private String roleName;",
      "    private Integer level;",
      "}",
      "",
      "public class OrderDTO {",
      "    private String orderId;",
      "    private BigDecimal amount;",
      "}"
    ].join("\n"),
    entityCode: [
      "@Entity",
      "@Table(name = \"user\")",
      "public class UserEntity {",
      "    @Id",
      "    @GeneratedValue",
      "    @Column(name = \"user_id\")",
      "    @Comment(\"用户唯一ID\")",
      "    private Long userId;",
      "",
      "    @Column(length = 50)",
      "    @Comment(\"用户姓名\")",
      "    private String name;",
      "",
      "    @Column(unique = true)",
      "    @Comment(\"邮箱地址\")",
      "    private String email;",
      "",
      "    @Column(name = \"birth_date\")",
      "    @Comment(\"出生日期\")",
      "    private Date birthday;",
      "",
      "    @Comment(\"年龄\")",
      "    private Integer age;",
      "}"
    ].join("\n")
  };

  const TYPE_EXAMPLES = {
    String: "string",
    CharSequence: "string",
    Long: 10086,
    long: 10086,
    Integer: 0,
    int: 0,
    Short: 0,
    short: 0,
    Double: 0,
    double: 0,
    Float: 0,
    float: 0,
    BigDecimal: 0,
    BigInteger: 0,
    Boolean: false,
    boolean: false,
    Date: "2026-07-02",
    LocalDate: "2026-07-02",
    LocalDateTime: "2026-07-02T10:00:00",
    LocalTime: "10:00:00",
    Instant: "2026-07-02T10:00:00Z",
    UUID: "550e8400-e29b-41d4-a716-446655440000"
  };

  const CHINESE_TOKEN_MAP = {
    id: "ID",
    user: "用户",
    tenant: "租户",
    name: "名称",
    email: "邮箱",
    phone: "手机号",
    mobile: "手机号",
    birthday: "出生日期",
    birth: "出生",
    age: "年龄",
    role: "角色",
    info: "信息",
    level: "等级",
    order: "订单",
    list: "列表",
    amount: "金额",
    total: "总数",
    count: "数量",
    status: "状态",
    code: "编码",
    message: "消息",
    desc: "说明",
    description: "说明",
    address: "地址",
    city: "城市",
    province: "省份",
    created: "创建",
    updated: "更新",
    time: "时间",
    date: "日期",
    start: "开始",
    end: "结束",
    url: "地址",
    token: "令牌",
    type: "类型",
    detail: "详情"
  };

  const state = {
    assistEnabled: true,
    currentDoc: null,
    savedDocs: [],
    activeSavedDocId: null,
    exampleCommentsEnabled: false,
    requestExampleEditable: false,
    responseExampleEditable: false,
    requestExampleText: "",
    responseExampleText: "",
    requestExampleCustomized: false,
    responseExampleCustomized: false
  };

  const els = {};

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheElements();
    loadSavedDocs();
    bindEvents();
    if (state.savedDocs.length) {
      loadSavedDoc(state.savedDocs[0].id);
    } else {
      applySampleInput();
      generateDoc();
      renderSavedLibrary();
    }
  }

  function cacheElements() {
    [
      "httpMethod",
      "apiPath",
      "apiName",
      "apiDescription",
      "projectName",
      "moduleName",
      "contentType",
      "responseWrapper",
      "headersInput",
      "queryCode",
      "errorCodesInput",
      "requestCode",
      "responseCode",
      "entityCode",
      "generateBtn",
      "resetBtn",
      "sampleBtn",
      "themeBtn",
      "assistToggle",
      "saveConfigBtn",
      "saveAsNewBtn",
      "saveStatus",
      "savedLibrary",
      "exportHtmlBtn",
      "exportMdBtn",
      "exportPdfBtn",
      "emptyState",
      "previewRoot"
    ].forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function bindEvents() {
    const debouncedGenerate = debounce(generateDoc, 250);
    const docInputs = [
      els.httpMethod,
      els.apiPath,
      els.apiName,
      els.apiDescription,
      els.contentType,
      els.responseWrapper,
      els.headersInput,
      els.queryCode,
      els.errorCodesInput,
      els.requestCode,
      els.responseCode,
      els.entityCode
    ];
    docInputs.forEach((element) => {
      element.addEventListener("input", debouncedGenerate);
      element.addEventListener("change", debouncedGenerate);
      element.addEventListener("input", refreshSaveStatus);
      element.addEventListener("change", refreshSaveStatus);
    });
    [els.projectName, els.moduleName].forEach((element) => {
      element.addEventListener("input", refreshSaveStatus);
      element.addEventListener("change", refreshSaveStatus);
    });

    els.generateBtn.addEventListener("click", generateDoc);
    els.sampleBtn.addEventListener("click", () => {
      applySampleInput();
      generateDoc();
    });
    els.resetBtn.addEventListener("click", () => {
      resetInputs();
      generateDoc();
    });
    els.themeBtn.addEventListener("click", toggleTheme);
    els.assistToggle.addEventListener("click", toggleAssist);
    els.saveConfigBtn.addEventListener("click", () => saveCurrentDoc(false));
    els.saveAsNewBtn.addEventListener("click", () => saveCurrentDoc(true));
    els.exportHtmlBtn.addEventListener("click", exportHtml);
    els.exportMdBtn.addEventListener("click", exportMarkdown);
    els.exportPdfBtn.addEventListener("click", exportPdf);
    els.previewRoot.addEventListener("click", handlePreviewClick);
    els.previewRoot.addEventListener("input", handlePreviewInput);
    els.savedLibrary.addEventListener("click", handleLibraryClick);
  }

  function applySampleInput() {
    Object.entries(SAMPLE_INPUT).forEach(([key, value]) => {
      if (els[key]) {
        els[key].value = value;
      }
    });
    state.assistEnabled = true;
    els.assistToggle.classList.add("is-on");
    state.exampleCommentsEnabled = false;
    state.requestExampleEditable = false;
    state.responseExampleEditable = false;
    state.requestExampleCustomized = false;
    state.responseExampleCustomized = false;
    state.requestExampleText = "";
    state.responseExampleText = "";
    refreshSaveStatus();
  }

  function resetInputs() {
    [
      "apiPath",
      "apiName",
      "apiDescription",
      "headersInput",
      "queryCode",
      "errorCodesInput",
      "requestCode",
      "responseCode",
      "entityCode"
    ].forEach((id) => {
      els[id].value = "";
    });
    els.httpMethod.value = "POST";
    els.contentType.value = "application/json";
    els.responseWrapper.value = "data";
    state.assistEnabled = true;
    els.assistToggle.classList.add("is-on");
    state.activeSavedDocId = null;
    state.exampleCommentsEnabled = false;
    state.requestExampleEditable = false;
    state.responseExampleEditable = false;
    state.requestExampleCustomized = false;
    state.responseExampleCustomized = false;
    state.requestExampleText = "";
    state.responseExampleText = "";
    refreshSaveStatus();
    renderSavedLibrary();
  }

  function toggleTheme() {
    document.body.classList.toggle("dark");
    els.themeBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  }

  function toggleAssist() {
    state.assistEnabled = !state.assistEnabled;
    els.assistToggle.classList.toggle("is-on", state.assistEnabled);
    generateDoc();
  }

  function handleLibraryClick(event) {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) {
      return;
    }

    const { action, id } = actionButton.dataset;
    if (!id) {
      return;
    }

    if (action === "load") {
      loadSavedDoc(id);
      return;
    }

    if (action === "delete") {
      deleteSavedDoc(id);
    }
  }

  function handlePreviewInput(event) {
    const editor = event.target.closest(".example-editor");
    if (!editor) {
      return;
    }

    const kind = editor.dataset.exampleKind;
    if (kind === "request") {
      state.requestExampleText = editor.value;
      state.requestExampleCustomized = true;
    }
    if (kind === "response") {
      state.responseExampleText = editor.value;
      state.responseExampleCustomized = true;
    }

    const copyButton = editor.closest(".example-block")?.querySelector(".copy-button");
    if (copyButton) {
      copyButton.dataset.copy = editor.value;
    }
    refreshSaveStatus();
  }

  function handlePreviewClick(event) {
    const exampleActionButton = event.target.closest("[data-example-action]");
    if (exampleActionButton) {
      const { exampleAction, exampleKind } = exampleActionButton.dataset;
      if (exampleAction === "toggle-comments") {
        toggleExampleComments();
        return;
      }
      if (exampleAction === "toggle-edit" && exampleKind) {
        toggleExampleEdit(exampleKind);
        return;
      }
    }

    const cardHeader = event.target.closest(".doc-card-header");
    if (cardHeader) {
      const body = cardHeader.nextElementSibling;
      if (body) {
        body.hidden = !body.hidden;
      }
      return;
    }

    const treeButton = event.target.closest(".tree-toggle");
    if (treeButton) {
      toggleTreeNode(treeButton);
      return;
    }

    const copyButton = event.target.closest(".copy-button");
    if (copyButton) {
      copyText(copyButton.dataset.copy || "");
      const original = copyButton.textContent;
      copyButton.textContent = "已复制";
      setTimeout(() => {
        copyButton.textContent = original;
      }, 1400);
    }
  }

  function toggleExampleComments() {
    state.exampleCommentsEnabled = !state.exampleCommentsEnabled;
    state.requestExampleCustomized = false;
    state.responseExampleCustomized = false;
    syncExampleTextsFromDoc(true);
    renderDoc(state.currentDoc);
    refreshSaveStatus();
  }

  function toggleExampleEdit(kind) {
    if (kind === "request") {
      state.requestExampleEditable = !state.requestExampleEditable;
    }
    if (kind === "response") {
      state.responseExampleEditable = !state.responseExampleEditable;
    }
    renderDoc(state.currentDoc);
  }

  function toggleTreeNode(button) {
    button.dataset.expanded = button.dataset.expanded === "false" ? "true" : "false";
    const icon = button.querySelector(".icon");
    icon.textContent = button.dataset.expanded === "false" ? "▸" : "▾";
    refreshTreeVisibility(button.closest("table"));
  }

  function refreshTreeVisibility(table) {
    const toggleButtons = new Map();
    table.querySelectorAll(".tree-toggle").forEach((button) => {
      toggleButtons.set(button.dataset.nodeId, button);
    });

    table.querySelectorAll("tbody tr").forEach((row) => {
      const lineage = row.dataset.lineage ? row.dataset.lineage.split(" ") : [];
      const shouldHide = lineage.some((nodeId) => {
        const toggle = toggleButtons.get(nodeId);
        return toggle && toggle.dataset.expanded === "false";
      });
      row.hidden = shouldHide;
    });
  }

  function generateDoc() {
    const requestParse = parseJavaSource(els.requestCode.value);
    const responseParse = parseJavaSource(els.responseCode.value);
    const entityParse = parseJavaSource(els.entityCode.value);
    const queryParse = parseJavaSource(els.queryCode.value);

    const requestRoot = getRootClass(requestParse);
    const responseRoot = getRootClass(responseParse);
    const queryRoot = getRootClass(queryParse);
    const entityIndex = buildEntityIndex(entityParse.classes);

    const requestRows = requestRoot ? buildSchemaRows(requestRoot, requestParse.classes, entityIndex) : [];
    const responseRows = responseRoot ? buildSchemaRows(responseRoot, responseParse.classes, entityIndex) : [];
    const queryRows = queryRoot ? buildSchemaRows(queryRoot, queryParse.classes, entityIndex) : [];
    const pathParams = buildPathParams(els.apiPath.value, requestRows, queryRows, entityIndex);

    const requestExample = requestRoot ? buildExampleObject(requestRoot, requestParse.classes, entityIndex) : null;
    const responseBody = responseRoot ? buildExampleObject(responseRoot, responseParse.classes, entityIndex) : null;
    const responseExample = wrapResponse(responseBody);

    const doc = {
      meta: buildMeta(),
      headers: parseHeaders(els.headersInput.value),
      errors: parseErrorCodes(els.errorCodesInput.value),
      pathParams,
      queryRows,
      requestRows,
      responseRows,
      requestExample,
      responseExample,
      warnings: collectWarnings({
        requestParse,
        responseParse,
        queryParse,
        requestRoot,
        responseRoot
      })
    };

    state.currentDoc = doc;
    syncExampleTextsFromDoc();
    renderDoc(doc);
    refreshSaveStatus();
  }

  function buildMeta() {
    const method = els.httpMethod.value;
    const path = els.apiPath.value.trim();
    const apiName = els.apiName.value.trim() || inferTitleFromPath(path);
    const description = els.apiDescription.value.trim() || inferApiDescription(apiName, method, path);

    return {
      method,
      path,
      title: apiName,
      description,
      contentType: els.contentType.value,
      wrapper: els.responseWrapper.value,
      methodClass: `method-${method.toLowerCase()}`
    };
  }

  function collectWarnings(context) {
    const warnings = [];
    if (!context.requestRoot && els.requestCode.value.trim()) {
      warnings.push("请求 DTO 源码未识别出可解析的类，请确认字段为标准 Java 成员变量声明。");
    }
    if (!context.responseRoot && els.responseCode.value.trim()) {
      warnings.push("响应 VO 源码未识别出可解析的类，请确认字段为标准 Java 成员变量声明。");
    }
    if (context.requestParse.unknownLines.length > 0 || context.responseParse.unknownLines.length > 0) {
      warnings.push("部分复杂语法未参与结构化解析，建议优先提供 DTO / VO / Entity 字段定义本体。");
    }
    return warnings;
  }

  function renderDoc(doc) {
    if (!doc) {
      return;
    }
    els.emptyState.hidden = true;
    els.emptyState.style.display = "none";
    els.previewRoot.hidden = false;
    els.previewRoot.style.display = "flex";
    els.previewRoot.innerHTML = [
      renderSummaryCard(doc),
      renderTableCard("请求头", "Headers", renderHeaderTable(doc.headers), !doc.headers.length),
      renderTableCard("路径参数", "Path", renderPathTable(doc.pathParams), !doc.pathParams.length),
      renderTableCard("查询参数", "Query", renderSchemaTable(doc.queryRows, true), !doc.queryRows.length),
      renderSchemaCard("请求参数", "Body", "request", doc.requestRows, state.requestExampleText),
      renderSchemaCard("响应参数", "Response", "response", doc.responseRows, state.responseExampleText),
      renderTableCard("错误码说明", "Errors", renderErrorTable(doc.errors), !doc.errors.length),
      renderWarningsCard(doc.warnings)
    ].filter(Boolean).join("");

    els.previewRoot.querySelectorAll("table").forEach(refreshTreeVisibility);
  }

  function renderSummaryCard(doc) {
    return `
      <article class="doc-card">
        <div class="doc-card-header">
          <span class="method-badge ${doc.meta.methodClass}">${escapeHtml(doc.meta.method)}</span>
          <code>${escapeHtml(doc.meta.path || "/api/example")}</code>
        </div>
        <div class="doc-card-body">
          <div class="summary-title">
            <h3>${escapeHtml(doc.meta.title)}</h3>
            ${state.assistEnabled ? '<span class="tag">智能补全已启用</span>' : ""}
          </div>
          <p class="summary-description">${escapeHtml(doc.meta.description)}</p>
          <div class="meta-grid">
            <div class="meta-item"><span>请求方式</span><strong>${escapeHtml(doc.meta.method)}</strong></div>
            <div class="meta-item"><span>接口路径</span><strong><code>${escapeHtml(doc.meta.path || "/api/example")}</code></strong></div>
            <div class="meta-item"><span>Content-Type</span><strong>${escapeHtml(doc.meta.contentType)}</strong></div>
            <div class="meta-item"><span>响应包装</span><strong>${doc.meta.wrapper === "data" ? "标准 data 包裹" : "裸对象"}</strong></div>
          </div>
        </div>
      </article>
    `;
  }

  function renderTableCard(title, tag, content, isEmpty) {
    return `
      <article class="doc-card">
        <div class="doc-card-header">
          <span>${escapeHtml(title)}</span>
          <span class="tag">${escapeHtml(tag)}</span>
        </div>
        <div class="doc-card-body">
          ${isEmpty ? '<p class="hint">暂无可展示数据。</p>' : content}
        </div>
      </article>
    `;
  }

  function renderSchemaCard(title, tag, kind, rows, exampleText) {
    const isEditable = kind === "request" ? state.requestExampleEditable : state.responseExampleEditable;
    const commentLabel = state.exampleCommentsEnabled ? "注释已开" : "注释已关";
    const editLabel = isEditable ? "编辑已开" : "编辑已关";
    return `
      <article class="doc-card">
        <div class="doc-card-header">
          <span>${escapeHtml(title)}</span>
          <span class="tag">${escapeHtml(tag)}</span>
        </div>
        <div class="doc-card-body">
          ${rows.length ? renderSchemaTable(rows, false) : '<p class="hint">暂无可解析字段。</p>'}
          <div class="hint">示例 JSON 会基于字段类型、注解与嵌套结构自动生成。</div>
          <div class="example-block">
            <div class="example-toolbar">
              <button class="button button-ghost example-toggle" type="button" data-example-action="toggle-comments">${commentLabel}</button>
              <button class="button button-ghost example-toggle" type="button" data-example-action="toggle-edit" data-example-kind="${kind}">${editLabel}</button>
              <button class="button button-ghost copy-button" type="button" data-copy='${escapeAttribute(exampleText || "")}'>复制 JSON</button>
            </div>
            <textarea class="example-editor" data-example-kind="${kind}" spellcheck="false" ${isEditable ? "" : "readonly"}>${escapeHtml(exampleText || "")}</textarea>
          </div>
        </div>
      </article>
    `;
  }

  function renderWarningsCard(warnings) {
    if (!warnings.length) {
      return "";
    }
    return `
      <article class="doc-card">
        <div class="doc-card-header">
          <span>解析提示</span>
          <span class="tag">Warnings</span>
        </div>
        <div class="doc-card-body">
          <div class="warning-list">
            ${warnings.map((warning) => `<div class="warning-item">${escapeHtml(warning)}</div>`).join("")}
          </div>
        </div>
      </article>
    `;
  }

  function syncExampleTextsFromDoc(forceReset) {
    if (!state.currentDoc) {
      return;
    }

    const requestText = buildExampleText(state.currentDoc.requestExample || {}, state.currentDoc.requestRows, state.exampleCommentsEnabled);
    const responsePrefix = state.currentDoc.meta.wrapper === "data" ? ["data"] : [];
    const responseText = buildExampleText(state.currentDoc.responseExample || {}, state.currentDoc.responseRows, state.exampleCommentsEnabled, responsePrefix);

    if (forceReset || !state.requestExampleCustomized || !state.requestExampleText) {
      state.requestExampleText = requestText;
      state.requestExampleCustomized = false;
    }
    if (forceReset || !state.responseExampleCustomized || !state.responseExampleText) {
      state.responseExampleText = responseText;
      state.responseExampleCustomized = false;
    }
  }

  function buildExampleText(exampleObject, rows, withComments, rootPrefix) {
    const descriptionMap = buildDescriptionMap(rows, rootPrefix || []);
    return formatExampleNode(exampleObject, [], 0, withComments, descriptionMap).join("\n");
  }

  function buildDescriptionMap(rows, rootPrefix) {
    const map = new Map();
    rows.forEach((row) => {
      const key = rootPrefix.concat(row.path || [row.name]).join(".");
      if (row.description && !map.has(key)) {
        map.set(key, row.description);
      }
    });
    return map;
  }

  function formatExampleNode(value, currentPath, indentLevel, withComments, descriptionMap) {
    const indent = "  ".repeat(indentLevel);
    if (Array.isArray(value)) {
      if (!value.length) {
        return [`${indent}[]`];
      }
      const childLines = formatExampleNode(value[0], currentPath, indentLevel + 1, withComments, descriptionMap);
      return [
        `${indent}[`,
        ...appendCommaToLastLine(childLines),
        `${indent}]`
      ];
    }

    if (value && typeof value === "object") {
      const entries = Object.entries(value);
      if (!entries.length) {
        return [`${indent}{}`];
      }

      const lines = [`${indent}{`];
      entries.forEach(([key, childValue], index) => {
        const childPath = currentPath.concat(key);
        const childIndent = "  ".repeat(indentLevel + 1);
        const renderedValue = formatInlineValue(childValue);
        const comment = withComments ? descriptionMap.get(childPath.join(".")) : "";

        if (isScalarValue(childValue)) {
          lines.push(`${childIndent}"${key}": ${renderedValue}${index < entries.length - 1 ? "," : ""}${comment ? `  // ${comment}` : ""}`);
          return;
        }

        const nestedLines = formatExampleNode(childValue, childPath, indentLevel + 1, withComments, descriptionMap);
        const firstLine = nestedLines[0].replace(childIndent, "");
        lines.push(`${childIndent}"${key}": ${firstLine}`);
        nestedLines.slice(1).forEach((line) => lines.push(line));
        const lastIndex = lines.length - 1;
        lines[lastIndex] = `${lines[lastIndex]}${index < entries.length - 1 ? "," : ""}${comment ? `  // ${comment}` : ""}`;
      });
      lines.push(`${indent}}`);
      return lines;
    }

    return [`${indent}${formatInlineValue(value)}`];
  }

  function appendCommaToLastLine(lines) {
    if (!lines.length) {
      return lines;
    }
    const cloned = lines.slice();
    cloned[cloned.length - 1] = `${cloned[cloned.length - 1]},`;
    return cloned;
  }

  function isScalarValue(value) {
    return value == null || typeof value !== "object";
  }

  function formatInlineValue(value) {
    if (typeof value === "string") {
      return JSON.stringify(value);
    }
    if (typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }
    if (value == null) {
      return "null";
    }
    if (Array.isArray(value)) {
      if (!value.length) {
        return "[]";
      }
      if (isScalarValue(value[0])) {
        return `[${value.map((item) => formatInlineValue(item)).join(", ")}]`;
      }
      return "[...]";
    }
    return "{...}";
  }

  function saveCurrentDoc(saveAsNew) {
    const projectName = els.projectName.value.trim();
    const moduleName = els.moduleName.value.trim();
    if (!projectName || !moduleName) {
      setSaveStatus("请先填写项目名和模块名，再进行保存。", "warning");
      return;
    }

    const snapshot = collectFormSnapshot();
    const title = snapshot.apiName.trim() || inferTitleFromPath(snapshot.apiPath.trim());
    const path = snapshot.apiPath.trim();
    const now = new Date().toISOString();

    let existing = null;
    if (!saveAsNew && state.activeSavedDocId) {
      existing = state.savedDocs.find((item) => item.id === state.activeSavedDocId) || null;
    }

    const record = {
      id: existing ? existing.id : createId(),
      projectName,
      moduleName,
      title,
      path,
      updatedAt: now,
      createdAt: existing ? existing.createdAt : now,
      payload: snapshot
    };

    if (existing) {
      state.savedDocs = state.savedDocs.map((item) => item.id === record.id ? record : item);
    } else {
      state.savedDocs.push(record);
    }

    sortSavedDocs();
    persistSavedDocs();
    state.activeSavedDocId = record.id;
    renderSavedLibrary();
    setSaveStatus(`已保存到 ${projectName} / ${moduleName}`, "success");
  }

  function loadSavedDoc(id) {
    const record = state.savedDocs.find((item) => item.id === id);
    if (!record) {
      setSaveStatus("未找到对应的保存文档。", "warning");
      return;
    }

    applyFormSnapshot(record.payload);
    state.activeSavedDocId = record.id;
    generateDoc();
    renderSavedLibrary();
    setSaveStatus(`已加载 ${record.projectName} / ${record.moduleName} / ${record.title}`, "success");
  }

  function deleteSavedDoc(id) {
    const record = state.savedDocs.find((item) => item.id === id);
    if (!record) {
      return;
    }

    state.savedDocs = state.savedDocs.filter((item) => item.id !== id);
    persistSavedDocs();
    if (state.activeSavedDocId === id) {
      state.activeSavedDocId = null;
    }
    renderSavedLibrary();
    refreshSaveStatus();
  }

  function renderSavedLibrary() {
    if (!state.savedDocs.length) {
      els.savedLibrary.className = "saved-library is-empty";
      els.savedLibrary.innerHTML = "还没有保存的接口文档。保存后会按“项目 / 模块 / 接口”显示在这里。";
      return;
    }

    const grouped = groupSavedDocs(state.savedDocs);
    els.savedLibrary.className = "saved-library";
    els.savedLibrary.innerHTML = Object.entries(grouped).map(([projectName, modules]) => `
      <div class="library-project">
        <div class="library-project-header">
          <div class="library-project-title">${escapeHtml(projectName)}</div>
          <span class="library-project-count">${countDocs(modules)} 个接口</span>
        </div>
        ${Object.entries(modules).map(([moduleName, docs]) => `
          <div class="library-module">
            <div class="library-module-header">
              <div class="library-module-title">${escapeHtml(moduleName)}</div>
              <span class="library-module-count">${docs.length}</span>
            </div>
            <div class="library-docs">
              ${docs.map((doc) => `
                <div class="library-doc ${doc.id === state.activeSavedDocId ? "is-active" : ""}">
                  <div class="library-doc-main">
                    <div class="library-doc-title">${escapeHtml(doc.title || "未命名接口")}</div>
                    <div class="library-doc-path">${escapeHtml(doc.path || "未填写接口路径")}</div>
                    <div class="library-doc-time">更新时间：${escapeHtml(formatDateTime(doc.updatedAt))}</div>
                  </div>
                  <div class="library-doc-actions">
                    <button class="library-action" type="button" data-action="load" data-id="${escapeAttribute(doc.id)}">加载</button>
                    <button class="library-action" type="button" data-action="delete" data-id="${escapeAttribute(doc.id)}">删除</button>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `).join("");
  }

  function groupSavedDocs(docs) {
    return docs.reduce((acc, doc) => {
      if (!acc[doc.projectName]) {
        acc[doc.projectName] = {};
      }
      if (!acc[doc.projectName][doc.moduleName]) {
        acc[doc.projectName][doc.moduleName] = [];
      }
      acc[doc.projectName][doc.moduleName].push(doc);
      return acc;
    }, {});
  }

  function countDocs(modules) {
    return Object.values(modules).reduce((sum, docs) => sum + docs.length, 0);
  }

  function collectFormSnapshot() {
    return {
      projectName: els.projectName.value,
      moduleName: els.moduleName.value,
      httpMethod: els.httpMethod.value,
      apiPath: els.apiPath.value,
      apiName: els.apiName.value,
      apiDescription: els.apiDescription.value,
      contentType: els.contentType.value,
      responseWrapper: els.responseWrapper.value,
      headersInput: els.headersInput.value,
      queryCode: els.queryCode.value,
      errorCodesInput: els.errorCodesInput.value,
      requestCode: els.requestCode.value,
      responseCode: els.responseCode.value,
      entityCode: els.entityCode.value,
      assistEnabled: state.assistEnabled,
      exampleCommentsEnabled: state.exampleCommentsEnabled,
      requestExampleText: state.requestExampleText,
      responseExampleText: state.responseExampleText,
      requestExampleCustomized: state.requestExampleCustomized,
      responseExampleCustomized: state.responseExampleCustomized
    };
  }

  function applyFormSnapshot(snapshot) {
    const safeSnapshot = snapshot || {};
    [
      "projectName",
      "moduleName",
      "httpMethod",
      "apiPath",
      "apiName",
      "apiDescription",
      "contentType",
      "responseWrapper",
      "headersInput",
      "queryCode",
      "errorCodesInput",
      "requestCode",
      "responseCode",
      "entityCode"
    ].forEach((key) => {
      if (els[key] && safeSnapshot[key] != null) {
        els[key].value = safeSnapshot[key];
      }
    });
    state.assistEnabled = safeSnapshot.assistEnabled !== false;
    state.exampleCommentsEnabled = safeSnapshot.exampleCommentsEnabled === true;
    state.requestExampleText = safeSnapshot.requestExampleText || "";
    state.responseExampleText = safeSnapshot.responseExampleText || "";
    state.requestExampleCustomized = safeSnapshot.requestExampleCustomized === true;
    state.responseExampleCustomized = safeSnapshot.responseExampleCustomized === true;
    state.requestExampleEditable = false;
    state.responseExampleEditable = false;
    els.assistToggle.classList.toggle("is-on", state.assistEnabled);
  }

  function loadSavedDocs() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      state.savedDocs = Array.isArray(parsed) ? parsed : [];
      sortSavedDocs();
    } catch (error) {
      state.savedDocs = [];
    }
  }

  function persistSavedDocs() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedDocs));
    } catch (error) {
      setSaveStatus("本地保存失败，可能是浏览器存储空间不足。", "warning");
    }
  }

  function sortSavedDocs() {
    state.savedDocs.sort((left, right) => String(right.updatedAt).localeCompare(String(left.updatedAt)));
  }

  function refreshSaveStatus() {
    if (!state.activeSavedDocId) {
      setSaveStatus("当前内容尚未保存", "");
      return;
    }

    const record = state.savedDocs.find((item) => item.id === state.activeSavedDocId);
    if (!record) {
      setSaveStatus("当前内容尚未保存", "");
      return;
    }

    const changed = JSON.stringify(record.payload) !== JSON.stringify(collectFormSnapshot());
    if (changed) {
      setSaveStatus(`当前内容相对 ${record.projectName} / ${record.moduleName} 已有未保存修改`, "warning");
      return;
    }

    setSaveStatus(`已保存到 ${record.projectName} / ${record.moduleName}`, "success");
  }

  function setSaveStatus(text, tone) {
    els.saveStatus.textContent = text;
    els.saveStatus.className = "save-status";
    if (tone === "warning") {
      els.saveStatus.classList.add("is-warning");
    }
    if (tone === "success") {
      els.saveStatus.classList.add("is-success");
    }
  }

  function createId() {
    return `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function formatDateTime(value) {
    if (!value) {
      return "-";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-") + " " + [
      String(date.getHours()).padStart(2, "0"),
      String(date.getMinutes()).padStart(2, "0")
    ].join(":");
  }

  function renderHeaderTable(headers) {
    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Header</th>
              <th>示例值</th>
              <th>必填</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            ${headers.map((item) => `
              <tr>
                <td><code>${escapeHtml(item.name)}</code></td>
                <td><code>${escapeHtml(item.example || "-")}</code></td>
                <td>${renderRequiredBadge(item.required)}</td>
                <td>${escapeHtml(item.description || "-")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPathTable(rows) {
    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>参数名</th>
              <th>类型</th>
              <th>必填</th>
              <th>说明</th>
              <th>示例值</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((item) => `
              <tr>
                <td><code>${escapeHtml(item.name)}</code></td>
                <td><span class="type-badge">${escapeHtml(item.type)}</span></td>
                <td>${renderRequiredBadge(true)}</td>
                <td>${escapeHtml(item.description || "自动从 URL 占位符提取")}</td>
                <td><code>${escapeHtml(formatExampleInline(item.example))}</code></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderErrorTable(errors) {
    return `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>错误码</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            ${errors.map((item) => `
              <tr>
                <td><code>${escapeHtml(item.code)}</code></td>
                <td>${escapeHtml(item.description)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSchemaTable(rows, isQuery) {
    const headers = isQuery
      ? "<tr><th>字段名</th><th>类型</th><th>必填</th><th>约束</th><th>说明</th><th>示例值</th></tr>"
      : "<tr><th>字段名</th><th>类型</th><th>必填</th><th>约束</th><th>说明</th><th>示例值</th></tr>";

    return `
      <div class="table-wrap">
        <table>
          <thead>${headers}</thead>
          <tbody>
            ${rows.map(renderSchemaRow).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderSchemaRow(row) {
    const hasChildren = row.children.length > 0;
    const indentation = `<span class="indent" style="width:${row.level * 18}px"></span>`;
    const nameCell = hasChildren
      ? `${indentation}<button class="tree-toggle" type="button" data-node-id="${row.id}" data-expanded="true"><span class="icon">▾</span><code>${escapeHtml(row.name)}</code></button>`
      : `${indentation}<code>${escapeHtml(row.name)}</code>`;

    return `
      <tr data-level="${row.level}" data-lineage="${row.lineage.join(" ")}">
        <td>${nameCell}</td>
        <td><span class="type-badge">${escapeHtml(row.typeLabel)}</span></td>
        <td>${renderRequiredBadge(row.required)}</td>
        <td>${escapeHtml(row.constraintsLabel || "-")}</td>
        <td>${escapeHtml(row.description || "-")}</td>
        <td><code>${escapeHtml(formatExampleInline(row.example))}</code></td>
      </tr>
    `;
  }

  function renderRequiredBadge(required) {
    return required
      ? '<span class="required-badge is-required">必填</span>'
      : '<span class="required-badge">可选</span>';
  }

  function parseHeaders(input) {
    return input.split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = splitPipeLine(line, 4);
        return {
          name: parts[0] || "",
          example: parts[1] || "",
          required: /^(是|true|y|yes|required)$/i.test(parts[2] || ""),
          description: parts[3] || ""
        };
      })
      .filter((item) => item.name);
  }

  function parseErrorCodes(input) {
    return input.split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = splitPipeLine(line, 2);
        return {
          code: parts[0] || "",
          description: parts[1] || ""
        };
      })
      .filter((item) => item.code);
  }

  function splitPipeLine(line, expectedParts) {
    const rawParts = line.split("|").map((part) => part.trim());
    while (rawParts.length < expectedParts) {
      rawParts.push("");
    }
    return rawParts;
  }

  function buildPathParams(path, requestRows, queryRows, entityIndex) {
    const placeholders = [...path.matchAll(/\{([^}]+)\}/g)].map((match) => match[1]);
    const rowsByName = new Map();
    [...requestRows, ...queryRows].forEach((row) => {
      rowsByName.set(row.rawName, row);
      rowsByName.set(row.name, row);
    });

    return placeholders.map((name) => {
      const match = rowsByName.get(name) || entityIndex.get(name);
      return {
        name,
        type: match ? (match.typeLabel || match.type || "String") : "String",
        description: match ? (match.description || "自动从 URL 占位符提取") : "自动从 URL 占位符提取",
        example: match ? (match.example || "string") : "string"
      };
    });
  }

  function wrapResponse(body) {
    if (els.responseWrapper.value === "none") {
      return body || {};
    }
    return {
      code: 200,
      message: "success",
      data: body || {}
    };
  }

  function buildEntityIndex(classMap) {
    const index = new Map();
    Object.values(classMap).forEach((clazz) => {
      clazz.fields.forEach((field) => {
        if (!index.has(field.name)) {
          index.set(field.name, field);
        }
        if (field.jsonName && !index.has(field.jsonName)) {
          index.set(field.jsonName, field);
        }
      });
    });
    return index;
  }

  function getRootClass(parseResult) {
    if (!parseResult.order.length) {
      return null;
    }
    return parseResult.classes[parseResult.order[0]] || null;
  }

  function buildSchemaRows(rootClass, classMap, entityIndex) {
    const rows = [];
    let sequence = 0;

    function visitField(field, level, lineage, seenTypes, pathSegments) {
      if (field.hidden) {
        return;
      }

      const enriched = enrichField(field, entityIndex);
      const analysis = analyzeType(enriched.type);
      const rowId = `node-${sequence += 1}`;
      const row = {
        id: rowId,
        level,
        lineage,
        path: pathSegments,
        rawName: enriched.name,
        name: enriched.jsonName || enriched.name,
        typeLabel: buildTypeLabel(analysis),
        required: enriched.required,
        constraintsLabel: enriched.constraints.join(", "),
        description: enriched.description,
        example: normalizeExampleForInline(enriched.example, analysis),
        children: []
      };

      rows.push(row);

      const nextSeen = new Set(seenTypes);
      const nestedClass = resolveNestedClass(analysis, classMap);
      if (nestedClass && !nextSeen.has(nestedClass.name)) {
        nextSeen.add(nestedClass.name);
        nestedClass.fields.forEach((child) => {
          row.children.push(child.name);
          visitField(child, level + 1, lineage.concat(rowId), nextSeen, pathSegments.concat(child.jsonName || child.name));
        });
      }
    }

    rootClass.fields.forEach((field) => visitField(field, 0, [], new Set([rootClass.name]), [field.jsonName || field.name]));
    return rows;
  }

  function enrichField(field, entityIndex) {
    const entityMatch = entityIndex.get(field.name) || entityIndex.get(field.jsonName);
    const description = field.description || (entityMatch ? entityMatch.description : "") || (state.assistEnabled ? guessDescription(field.name, field.type) : "");
    const example = field.example != null
      ? field.example
      : entityMatch && entityMatch.example != null
        ? entityMatch.example
        : inferExample(field.name, field.type, field.format);
    const constraints = [...field.constraints];
    if (entityMatch) {
      entityMatch.constraints.forEach((constraint) => {
        if (!constraints.includes(constraint)) {
          constraints.push(constraint);
        }
      });
    }

    return {
      ...field,
      description,
      example,
      constraints
    };
  }

  function buildExampleObject(rootClass, classMap, entityIndex) {
    const seen = new Set([rootClass.name]);
    const result = {};
    rootClass.fields.forEach((field) => {
      if (!field.hidden) {
        result[field.jsonName || field.name] = buildExampleValue(field, classMap, entityIndex, seen);
      }
    });
    return result;
  }

  function buildExampleValue(field, classMap, entityIndex, seenTypes) {
    const enriched = enrichField(field, entityIndex);
    const analysis = analyzeType(enriched.type);
    const nestedClass = resolveNestedClass(analysis, classMap);

    if (nestedClass && !seenTypes.has(nestedClass.name)) {
      const nextSeen = new Set(seenTypes);
      nextSeen.add(nestedClass.name);
      const nestedObject = {};
      nestedClass.fields.forEach((child) => {
        if (!child.hidden) {
          nestedObject[child.jsonName || child.name] = buildExampleValue(child, classMap, entityIndex, nextSeen);
        }
      });
      if (analysis.kind === "array") {
        return [nestedObject];
      }
      return nestedObject;
    }

    return coerceExampleValue(enriched.example, analysis);
  }

  function coerceExampleValue(example, analysis) {
    if (analysis.kind === "array") {
      return [coerceExampleValue(inferExample("", analysis.elementType, ""), analyzeType(analysis.elementType))];
    }
    if (example != null) {
      return coerceLiteral(example, analysis.baseType);
    }
    return coerceLiteral(inferExample("", analysis.baseType, ""), analysis.baseType);
  }

  function normalizeExampleForInline(example, analysis) {
    if (analysis.kind === "object") {
      return "{...}";
    }
    if (analysis.kind === "array") {
      return analysis.elementType && !isPrimitiveLike(analysis.elementType) ? "[{...}]" : "[...]";
    }
    const value = example != null ? coerceLiteral(example, analysis.baseType) : coerceLiteral(inferExample("", analysis.baseType, ""), analysis.baseType);
    if (typeof value === "object") {
      return JSON.stringify(value);
    }
    return value;
  }

  function coerceLiteral(value, type) {
    if (typeof value !== "string") {
      return value;
    }
    const trimmed = value.trim();
    if (!trimmed.length) {
      return inferByType(type);
    }
    if (/^(true|false)$/i.test(trimmed)) {
      return trimmed.toLowerCase() === "true";
    }
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      return Number(trimmed);
    }
    return trimmed;
  }

  function resolveNestedClass(analysis, classMap) {
    if (analysis.kind === "object" && classMap[analysis.baseType]) {
      return classMap[analysis.baseType];
    }
    if (analysis.kind === "array" && classMap[analysis.elementType]) {
      return classMap[analysis.elementType];
    }
    return null;
  }

  function buildTypeLabel(analysis) {
    if (analysis.kind === "array") {
      return `Array<${analysis.elementType}>`;
    }
    return analysis.baseType;
  }

  function analyzeType(type) {
    const normalized = (type || "Object").replace(/\s+/g, " ").trim();
    const arrayMatch = normalized.match(/^List<(.+)>$|^Set<(.+)>$|^Collection<(.+)>$|^ArrayList<(.+)>$/);
    if (arrayMatch) {
      const elementType = (arrayMatch[1] || arrayMatch[2] || arrayMatch[3] || arrayMatch[4] || "Object").trim();
      return { kind: "array", baseType: normalized, elementType: stripGeneric(elementType) };
    }
    if (/\[\]$/.test(normalized)) {
      return { kind: "array", baseType: normalized, elementType: normalized.replace(/\[\]$/, "") };
    }
    return { kind: isPrimitiveLike(normalized) ? "primitive" : "object", baseType: stripGeneric(normalized) };
  }

  function stripGeneric(type) {
    return type.replace(/<.*>/g, "").trim();
  }

  function isPrimitiveLike(type) {
    return [
      "String", "Long", "long", "Integer", "int", "Short", "short", "Double", "double",
      "Float", "float", "Boolean", "boolean", "BigDecimal", "BigInteger", "Date",
      "LocalDate", "LocalDateTime", "LocalTime", "Instant", "UUID"
    ].includes(stripGeneric(type));
  }

  function parseJavaSource(source) {
    const classes = {};
    const order = [];
    const unknownLines = [];

    const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
    let pendingAnnotations = [];
    let pendingComment = [];
    let blockComment = [];
    let inBlockComment = false;
    let braceDepth = 0;
    let pendingClass = null;
    const classStack = [];

    lines.forEach((rawLine) => {
      let line = rawLine;
      const trimmed = line.trim();

      if (inBlockComment) {
        blockComment.push(trimmed);
        if (trimmed.includes("*/")) {
          pendingComment = pendingComment.concat(cleanCommentBlock(blockComment));
          blockComment = [];
          inBlockComment = false;
        }
        return;
      }

      if (/^(\/\*\*?|^\*)/.test(trimmed)) {
        blockComment.push(trimmed);
        if (trimmed.includes("*/")) {
          pendingComment = pendingComment.concat(cleanCommentBlock(blockComment));
          blockComment = [];
        } else {
          inBlockComment = true;
        }
        return;
      }

      if (trimmed.startsWith("//")) {
        pendingComment.push(trimmed.replace(/^\/\//, "").trim());
        return;
      }

      let inlineComment = "";
      const inlineCommentIndex = line.indexOf("//");
      if (inlineCommentIndex >= 0) {
        inlineComment = line.slice(inlineCommentIndex + 2).trim();
        line = line.slice(0, inlineCommentIndex);
      }

      const code = line.trim();
      const depthBefore = braceDepth;

      if (!code) {
        if (!pendingAnnotations.length) {
          pendingComment = [];
        }
        braceDepth = updateBraceDepth(braceDepth, line);
        return;
      }

      if (pendingClass && code.includes("{")) {
        pendingClass.bodyDepth = depthBefore + 1;
        classStack.push(pendingClass);
        pendingClass = null;
      }

      const classMatch = code.match(/\b(class|record|data\s+class)\s+([A-Za-z_]\w*)\b(?:[^{]*\bextends\s+([A-Za-z_]\w*))?/);
      if (classMatch) {
        const name = classMatch[2];
        const clazz = {
          name,
          extendsName: classMatch[3] || "",
          annotations: pendingAnnotations.slice(),
          comment: pendingComment.join(" ").trim(),
          fields: []
        };
        classes[name] = clazz;
        order.push(name);
        if (code.includes("{")) {
          clazz.bodyDepth = depthBefore + 1;
          classStack.push(clazz);
        } else {
          pendingClass = clazz;
        }
        pendingAnnotations = [];
        pendingComment = [];
      } else if (code.startsWith("@")) {
        pendingAnnotations.push(code);
      } else {
        const currentClass = classStack[classStack.length - 1];
        if (currentClass && depthBefore === currentClass.bodyDepth && isFieldDeclaration(code)) {
          const field = parseFieldDeclaration(code, pendingAnnotations, pendingComment, inlineComment);
          if (field) {
            currentClass.fields.push(field);
          } else {
            unknownLines.push(code);
          }
          pendingAnnotations = [];
          pendingComment = [];
        } else if (!/^(package|import)\b/.test(code)) {
          pendingAnnotations = [];
          if (!/^\s*[\}\{]/.test(code) && !code.endsWith("{")) {
            pendingComment = [];
          }
        }
      }

      braceDepth = updateBraceDepth(braceDepth, line);
      while (classStack.length && braceDepth < classStack[classStack.length - 1].bodyDepth) {
        classStack.pop();
      }
    });

    return { classes, order, unknownLines };
  }

  function updateBraceDepth(braceDepth, line) {
    const sanitized = line.replace(/"[^"]*"|'[^']*'/g, "");
    const opens = (sanitized.match(/\{/g) || []).length;
    const closes = (sanitized.match(/\}/g) || []).length;
    return braceDepth + opens - closes;
  }

  function cleanCommentBlock(lines) {
    return lines
      .map((line) => line.replace(/^\/\*\*?/, "").replace(/\*\/$/, "").replace(/^\*\s?/, "").trim())
      .filter(Boolean);
  }

  function isFieldDeclaration(code) {
    return code.endsWith(";") && !code.includes("(");
  }

  function parseFieldDeclaration(code, annotations, comments, inlineComment) {
    const normalized = code.replace(/;\s*$/, "").trim();
    const match = normalized.match(/^(?:public|protected|private)?\s*(?:static\s+)?(?:final\s+)?(?:transient\s+)?(?:volatile\s+)?([\w<>\[\],.? ]+)\s+([A-Za-z_]\w*)\s*(?:=.*)?$/);
    if (!match) {
      return null;
    }

    const type = match[1].trim();
    const name = match[2].trim();
    if (name === "serialVersionUID") {
      return null;
    }

    const description = [comments.join(" ").trim(), inlineComment].filter(Boolean).join(" ").trim();
    const meta = extractFieldMeta(name, type, annotations, description);

    return {
      name,
      type,
      annotations: annotations.slice(),
      description: meta.description,
      jsonName: meta.jsonName,
      required: meta.required,
      hidden: meta.hidden,
      constraints: meta.constraints,
      example: meta.example,
      format: meta.format
    };
  }

  function extractFieldMeta(name, type, annotations, description) {
    let jsonName = "";
    let example = null;
    let format = "";
    let hidden = false;
    let required = false;
    const constraints = [];
    let resolvedDescription = description;

    annotations.forEach((annotation) => {
      const shortName = annotation.replace(/^@([\w.]+).*/, "$1").split(".").pop();
      const compact = annotation.replace(/\s+/g, " ").trim();

      if (["NotNull", "NotBlank", "NotEmpty", "NonNull"].includes(shortName)) {
        required = true;
        constraints.push(`@${shortName}`);
      }
      if (["Size", "Min", "Max", "Email", "Pattern", "Length", "DecimalMin", "DecimalMax"].includes(shortName)) {
        constraints.push(cleanAnnotationForConstraint(compact, shortName));
      }
      if (shortName === "JsonFormat") {
        format = extractNamedStringValue(compact, "pattern");
        constraints.push(format ? `@JsonFormat(${format})` : "@JsonFormat");
      }
      if (shortName === "JsonProperty") {
        jsonName = extractFirstString(compact);
      }
      if (shortName === "Column") {
        const length = extractNamedNumber(compact, "length");
        const nullable = extractNamedBoolean(compact, "nullable");
        if (length) {
          constraints.push(`@Column(length=${length})`);
        }
        if (nullable === false) {
          required = true;
        }
      }
      if (shortName === "Comment" && !resolvedDescription) {
        resolvedDescription = extractFirstString(compact);
      }
      if ((shortName === "ApiModelProperty" || shortName === "Schema") && !resolvedDescription) {
        resolvedDescription = extractNamedStringValue(compact, "value") || extractNamedStringValue(compact, "description") || extractFirstString(compact);
      }
      if ((shortName === "ApiModelProperty" || shortName === "Schema") && example == null) {
        example = extractNamedStringValue(compact, "example");
      }
      if (shortName === "Schema") {
        if (/requiredMode\s*=\s*REQUIRED/.test(compact) || /required\s*=\s*true/.test(compact)) {
          required = true;
        }
        if (/hidden\s*=\s*true/.test(compact)) {
          hidden = true;
        }
      }
      if (shortName === "ApiModelProperty") {
        if (/required\s*=\s*true/.test(compact)) {
          required = true;
        }
        if (/hidden\s*=\s*true/.test(compact)) {
          hidden = true;
        }
      }
      if (shortName === "JsonIgnore") {
        hidden = true;
      }
      if (!resolvedDescription) {
        const messageText = extractNamedStringValue(compact, "message");
        if (messageText) {
          resolvedDescription = messageText;
        }
      }
    });

    return {
      jsonName,
      required,
      hidden,
      constraints: dedupe(constraints),
      description: resolvedDescription,
      example,
      format
    };
  }

  function cleanAnnotationForConstraint(annotation, shortName) {
    const compact = annotation
      .replace(/message\s*=\s*"[^"]*"\s*,?\s*/g, "")
      .replace(/\(\s*,/g, "(")
      .replace(/,\s*\)/g, ")")
      .replace(/\s+/g, " ")
      .trim();
    if (compact === `@${shortName}`) {
      return compact;
    }
    return compact;
  }

  function extractNamedStringValue(annotation, key) {
    const match = annotation.match(new RegExp(`${key}\\s*=\\s*"([^"]*)"`, "i"));
    return match ? match[1] : "";
  }

  function extractNamedNumber(annotation, key) {
    const match = annotation.match(new RegExp(`${key}\\s*=\\s*(\\d+)`, "i"));
    return match ? match[1] : "";
  }

  function extractNamedBoolean(annotation, key) {
    const match = annotation.match(new RegExp(`${key}\\s*=\\s*(true|false)`, "i"));
    return match ? match[1].toLowerCase() === "true" : null;
  }

  function extractFirstString(annotation) {
    const match = annotation.match(/"([^"]*)"/);
    return match ? match[1] : "";
  }

  function dedupe(values) {
    return [...new Set(values.filter(Boolean))];
  }

  function inferTitleFromPath(path) {
    if (!path) {
      return "未命名接口";
    }
    const tokens = path.replace(/[{}]/g, "").split("/").filter(Boolean);
    if (!tokens.length) {
      return "未命名接口";
    }
    return `${tokens.map(toChineseToken).join("")}接口`;
  }

  function inferApiDescription(title, method, path) {
    const action = {
      GET: "获取",
      POST: "创建或提交",
      PUT: "更新",
      PATCH: "更新",
      DELETE: "删除"
    }[method] || "处理";
    return `${title}，用于${action}${path || "目标资源"}。`;
  }

  function guessDescription(name, type) {
    const analysis = analyzeType(type);
    const label = humanizeName(name);
    if (analysis.kind === "array") {
      return /列表$/.test(label) ? label : `${label}列表`;
    }
    if (analysis.kind === "object") {
      return /(信息|详情)$/.test(label) ? label : `${label}信息`;
    }
    if (/id$/i.test(name)) {
      return `${label}`;
    }
    return label;
  }

  function humanizeName(name) {
    const tokens = name
      .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
      .split(/[_\s]+/)
      .filter(Boolean)
      .map((token) => token.toLowerCase());
    return tokens.map(toChineseToken).join("");
  }

  function toChineseToken(token) {
    return CHINESE_TOKEN_MAP[token] || (token === token.toUpperCase() ? token : token.replace(/^./, (char) => char.toUpperCase()));
  }

  function inferExample(name, type, format) {
    const analysis = analyzeType(type);
    if (analysis.kind === "array") {
      return [inferExample(name, analysis.elementType, format)];
    }
    if (format) {
      if (/yyyy-MM-dd/.test(format)) {
        return "2026-07-02";
      }
      if (/HH:mm:ss/.test(format)) {
        return "10:00:00";
      }
    }
    if (/email/i.test(name)) {
      return "user@example.com";
    }
    if (/phone|mobile/i.test(name)) {
      return "13800138000";
    }
    if (/birthday|birth.*date|date/i.test(name)) {
      return "2026-07-02";
    }
    if (/name/i.test(name)) {
      return "张三";
    }
    if (/order.*id/i.test(name)) {
      return "ORD-20260702-001";
    }
    if (/amount|price|money/i.test(name)) {
      return 299.99;
    }
    if (/id$/i.test(name)) {
      return 10086;
    }
    return inferByType(analysis.baseType);
  }

  function inferByType(type) {
    if (Object.prototype.hasOwnProperty.call(TYPE_EXAMPLES, type)) {
      return TYPE_EXAMPLES[type];
    }
    return "string";
  }

  function formatExampleInline(example) {
    if (example == null) {
      return "-";
    }
    if (typeof example === "string") {
      return example;
    }
    return JSON.stringify(example);
  }

  function exportMarkdown() {
    if (!state.currentDoc) {
      return;
    }
    const markdown = buildMarkdown(state.currentDoc);
    downloadFile("code2doc-api.md", markdown, "text/markdown;charset=utf-8");
  }

  async function exportHtml() {
    if (!state.currentDoc) {
      return;
    }
    const html = await buildStandaloneHtml();
    downloadFile("code2doc-api.html", html, "text/html;charset=utf-8");
  }

  function exportPdf() {
    window.print();
  }

  function buildMarkdown(doc) {
    const lines = [];
    lines.push(`# ${doc.meta.title}`);
    lines.push("");
    lines.push(`- 请求方式：\`${doc.meta.method}\``);
    lines.push(`- 接口路径：\`${doc.meta.path}\``);
    lines.push(`- Content-Type：\`${doc.meta.contentType}\``);
    lines.push(`- 描述：${doc.meta.description}`);
    lines.push("");

    appendMarkdownTable(lines, "请求头", ["Header", "示例值", "必填", "说明"], doc.headers.map((item) => [
      item.name,
      item.example || "-",
      item.required ? "是" : "否",
      item.description || "-"
    ]));
    appendMarkdownTable(lines, "路径参数", ["参数名", "类型", "必填", "说明", "示例值"], doc.pathParams.map((item) => [
      item.name,
      item.type,
      "是",
      item.description || "-",
      formatExampleInline(item.example)
    ]));
    appendMarkdownSchema(lines, "查询参数", doc.queryRows);
    appendMarkdownSchema(lines, "请求参数", doc.requestRows);
    lines.push("## 请求示例");
    lines.push("```json");
    lines.push(state.requestExampleText || JSON.stringify(doc.requestExample || {}, null, 2));
    lines.push("```");
    lines.push("");

    appendMarkdownSchema(lines, "响应参数", doc.responseRows);
    lines.push("## 响应示例");
    lines.push("```json");
    lines.push(state.responseExampleText || JSON.stringify(doc.responseExample || {}, null, 2));
    lines.push("```");
    lines.push("");

    appendMarkdownTable(lines, "错误码说明", ["错误码", "说明"], doc.errors.map((item) => [
      item.code,
      item.description
    ]));

    return lines.join("\n");
  }

  function appendMarkdownSchema(lines, title, rows) {
    appendMarkdownTable(
      lines,
      title,
      ["字段名", "类型", "必填", "约束", "说明", "示例值"],
      rows.map((row) => [
        `${"  ".repeat(row.level)}${row.name}`,
        row.typeLabel,
        row.required ? "是" : "否",
        row.constraintsLabel || "-",
        row.description || "-",
        formatExampleInline(row.example)
      ])
    );
  }

  function appendMarkdownTable(lines, title, headers, rows) {
    lines.push(`## ${title}`);
    lines.push("");
    if (!rows.length) {
      lines.push("暂无数据");
      lines.push("");
      return;
    }
    lines.push(`| ${headers.join(" | ")} |`);
    lines.push(`| ${headers.map(() => "---").join(" | ")} |`);
    rows.forEach((row) => {
      lines.push(`| ${row.map((cell) => String(cell).replace(/\|/g, "\\|")).join(" | ")} |`);
    });
    lines.push("");
  }

  async function buildStandaloneHtml() {
    const title = state.currentDoc?.meta?.title || "接口文档";
    const bodyStyle = getComputedStyleInline(document.body);
    return [
      "<!DOCTYPE html>",
      '<html lang="zh-CN">',
      "<head>",
      '<meta charset="UTF-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      `<title>${escapeHtml(title)}</title>`,
      "<style>",
      getPreviewExportStyles(),
      "</style>",
      "</head>",
      `<body class="${document.body.classList.contains("dark") ? "dark" : ""}" style="${escapeAttribute(bodyStyle)}">`,
      buildPreviewExportMarkup(),
      buildPreviewExportScript(),
      "</body>",
      "</html>"
    ].join("");
  }

  function buildPreviewExportMarkup() {
    if (!state.currentDoc) {
      return '<main class="export-preview-shell"><p>暂无可导出的文档内容。</p></main>';
    }

    const sourcePane = document.querySelector(".preview-pane");
    const pane = sourcePane.cloneNode(true);
    const originalEditors = document.querySelectorAll(".preview-pane .example-editor");
    const clonedEditors = pane.querySelectorAll(".example-editor");

    clonedEditors.forEach((editor, index) => {
      const sourceEditor = originalEditors[index];
      if (!sourceEditor) {
        return;
      }
      editor.value = sourceEditor.value;
      editor.textContent = sourceEditor.value;
      if (sourceEditor.hasAttribute("readonly")) {
        editor.setAttribute("readonly", "readonly");
      } else {
        editor.removeAttribute("readonly");
      }
    });

    pane.querySelectorAll(".example-block").forEach((block) => {
      const editor = block.querySelector(".example-editor");
      const copyButton = block.querySelector(".copy-button");
      const codeText = editor ? editor.value : "";
      if (copyButton) {
        copyButton.dataset.copy = codeText;
      }
    });

    inlineComputedTree(sourcePane, pane);

    return `
      <main class="export-preview-shell">
        ${pane.outerHTML}
      </main>
    `;
  }

  function buildPreviewExportScript() {
    return `
      <script>
        document.addEventListener('click', function(event) {
          var header = event.target.closest('.doc-card-header');
          if (header) {
            var body = header.nextElementSibling;
            if (body && body.classList.contains('doc-card-body')) {
              body.hidden = !body.hidden;
            }
            return;
          }

          var treeButton = event.target.closest('.tree-toggle');
          if (treeButton) {
            treeButton.dataset.expanded = treeButton.dataset.expanded === 'false' ? 'true' : 'false';
            var icon = treeButton.querySelector('.icon');
            if (icon) {
              icon.textContent = treeButton.dataset.expanded === 'false' ? '▸' : '▾';
            }
            var table = treeButton.closest('table');
            if (table) {
              var toggleButtons = new Map();
              table.querySelectorAll('.tree-toggle').forEach(function(button) {
                toggleButtons.set(button.dataset.nodeId, button);
              });
              table.querySelectorAll('tbody tr').forEach(function(row) {
                var lineage = row.dataset.lineage ? row.dataset.lineage.split(' ') : [];
                var shouldHide = lineage.some(function(nodeId) {
                  var toggle = toggleButtons.get(nodeId);
                  return toggle && toggle.dataset.expanded === 'false';
                });
                row.hidden = shouldHide;
              });
            }
            return;
          }

          var copyButton = event.target.closest('.copy-button');
          if (copyButton) {
            navigator.clipboard.writeText(copyButton.dataset.copy || '').then(function() {
              var original = copyButton.textContent;
              copyButton.textContent = '已复制';
              setTimeout(function() {
                copyButton.textContent = original;
              }, 1200);
            });
          }
        });
      </script>
    `;
  }

  function getPreviewExportStyles() {
    return `
      body {
        min-height: 100vh;
      }

      .export-preview-shell {
        max-width: 1180px;
        margin: 0 auto;
        padding: 28px 18px 48px;
      }

      .export-preview-root {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .export-preview-shell .preview-pane {
        min-height: auto;
        overflow: visible;
        width: 100%;
      }

      .export-preview-shell .preview-body {
        overflow: visible;
      }

      .export-preview-shell .doc-card {
        overflow: visible;
      }

      .export-preview-shell .doc-card-header {
        cursor: default;
      }

      .export-preview-shell .preview-header .button-row {
        display: none;
      }

      .export-preview-shell .example-toolbar {
        justify-content: flex-end;
      }

      @media (max-width: 1120px) {
        .export-preview-shell {
          padding: 18px 12px 32px;
        }
      }
    `;
  }

  function inlineComputedTree(sourceRoot, targetRoot) {
    const sourceNodes = [sourceRoot].concat(Array.from(sourceRoot.querySelectorAll("*")));
    const targetNodes = [targetRoot].concat(Array.from(targetRoot.querySelectorAll("*")));

    sourceNodes.forEach((sourceNode, index) => {
      const targetNode = targetNodes[index];
      if (!targetNode) {
        return;
      }
      targetNode.setAttribute("style", getComputedStyleInline(sourceNode));
      if (sourceNode.hidden) {
        targetNode.hidden = true;
      }
      if (sourceNode instanceof HTMLTextAreaElement && targetNode instanceof HTMLTextAreaElement) {
        targetNode.value = sourceNode.value;
        targetNode.textContent = sourceNode.value;
      }
    });
  }

  function getComputedStyleInline(node) {
    const style = window.getComputedStyle(node);
    const rules = [];
    for (let index = 0; index < style.length; index += 1) {
      const property = style[index];
      const value = style.getPropertyValue(property);
      if (!value) {
        continue;
      }
      rules.push(`${property}:${value};`);
    }
    return rules.join("");
  }

  function copyText(text) {
    navigator.clipboard.writeText(text).catch(() => {
      window.prompt("复制失败，请手动复制以下内容：", text);
    });
  }

  function downloadFile(fileName, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function debounce(fn, wait) {
    let timer = null;
    return function debounced(...args) {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/\n/g, "&#10;");
  }
})();
