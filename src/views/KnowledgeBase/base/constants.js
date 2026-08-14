export let SORT = {
  descending: 'DESC', //降序
  ascending: 'ASC', //升序
}

export let PARSE_STATUS = {
  success: '成功',
  parsing: '解析中',
  fail: '失败',
};

export let PARSE_STATUS_TAGS = {
  success: { type: 'success', label: '成功', class: 'customClass' },
  parsing: { type: 'warning', label: '解析中', class: 'customClass' },
  fail: { type: 'danger', label: '失败', class: 'customClass' },
};

export let FILE_TYPE_MAP = {
  'PDF': 'PDF',
  'WORD': 'WORD',
  'EXCEL': 'EXCEL',
  'IMG': 'IMG',
};

// general: naive （支持的文件格式为MD、MDX、DOCX、XLSX、XLS (Excel 97-2003)、PPTX、PDF、TXT、JPEG、JPG、PNG、TIF、GIF、CSV、JSON、EML、HTML。）
// Q&A: qa （此块方法支持 excel 和 csv/txt 文件格式。）
// Resume: resume（支持的文件格式为DOCX、PDF、TXT。）
// Manual: manual （仅支持PDF。我们假设手册具有分层部分结构。 我们使用最低的部分标题作为对文档进行切片的枢轴。 因此，同一部分中的图和表不会被分割，并且块大小可能会很大。）
// Table: table （支持XLSX和CSV/TXT格式文件）
// Paper: paper （仅支持PDF文件。如果我们的模型运行良好，论文将按其部分进行切片，例如摘要、1.1、1.2等。）
// Book:  book （支持的文件格式为DOCX、PDF、TXT。由于一本书很长，并不是所有部分都有用，如果是 PDF， 请为每本书设置页面范围，以消除负面影响并节省分析计算时间。）
// Laws: laws （支持的文件格式为DOCX、PDF、TXT。法律文件有非常严格的书写格式。 我们使用文本特征来检测分割点。chunk的粒度与'ARTICLE'一致，所有上层文本都会包含在chunk中。）
// Presentation: presentation （支持的文件格式为PDF、PPTX。每个页面都将被视为一个块。 并且每个页面的缩略图都会被存储。您上传的所有PPT文件都会使用此方法自动分块，无需为每个PPT文件进行设置。）
// One:  one (支持的文件格式为DOCX、EXCEL、PDF、TXT。对于一个文档，它将被视为一个完整的块，根本不会被分割。如果你要总结的东西需要一篇文章的全部上下文，并且所选LLM的上下文长度覆盖了文档长度，你可以尝试这种方法。)
// Tag: tag (使用“Tag”分块方法的知识库用作标签集.其他知识库可以把标签集当中的标签按照相似度匹配到自己对应的文本块中，对这些知识库的查询也将根据此标签集对自己进行标记。)
export let ANALYTIC_METHOD_MAP = {
  'naive': 'general',
  'qa': 'Q&A',
  'resume': 'Resume',
  'manual': 'Manual',
  'table': 'Table',
  'paper': 'Paper',
  'book': 'Book',
  'laws': 'Laws',
  'presentation': 'Presentation',
  'one': 'One',
  'tag': 'Tag',
};