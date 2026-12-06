import S from "@sanity/desk-tool/structure-builder";

const hiddenTypes = ["workExperience", "educations", "blogPost"];

export default () =>
  S.list()
    .title("Portfolio content")
    .items([
      S.listItem()
        .title("Education")
        .schemaType("educations")
        .child(S.documentTypeList("educations").title("Education")),
      S.listItem()
        .title("Blog posts")
        .schemaType("blogPost")
        .child(S.documentTypeList("blogPost").title("Blog posts")),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (item) => !hiddenTypes.includes(item.getId())
      ),
    ]);
