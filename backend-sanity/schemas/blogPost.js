export const blogCategories = [
  { title: "Tech", value: "tech" },
  { title: "Travel", value: "travel" },
  { title: "Uttarakhand", value: "uttarakhand" },
  { title: "Personal", value: "personal" },
];

const imageFields = [
  {
    name: "alt",
    title: "Alt text",
    type: "string",
    validation: (Rule) => Rule.required().max(200),
  },
  { name: "caption", title: "Caption", type: "string" },
];

export default {
  name: "blogPost",
  title: "Blog post",
  type: "document",
  initialValue: () => ({ publishedAt: new Date().toISOString() }),
  fields: [
    { name: "title", title: "Title", type: "string", validation: (Rule) => Rule.required().max(100) },
    {
      name: "slug",
      title: "URL slug",
      type: "slug",
      description: "Keep this slug after publishing to preserve links to the post.",
      options: { source: "title", maxLength: 80 },
      validation: (Rule) => Rule.required().custom((slug) => {
        if (!slug?.current) return "Generate a URL slug.";
        if (slug.current.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.current)) {
          return "Use up to 80 lowercase letters, numbers, and hyphens.";
        }
        return blogCategories.some(({ value }) => value === slug.current)
          ? "This slug is reserved for a category page."
          : true;
      }),
    },
    {
      name: "category",
      title: "Category",
      type: "string",
      options: { list: blogCategories, layout: "radio" },
      validation: (Rule) => Rule.required().valid(blogCategories.map(({ value }) => value)),
    },
    {
      name: "excerpt",
      title: "Summary",
      type: "text",
      rows: 3,
      description: "Shown on the blog listing and in search and social previews.",
      validation: (Rule) => Rule.required().max(180),
    },
    { name: "publishedAt", title: "Publication date", type: "datetime", validation: (Rule) => Rule.required() },
    {
      name: "cover",
      title: "Cover image",
      type: "image",
      options: { hotspot: true },
      fields: imageFields,
    },
    {
      name: "body",
      title: "Article",
      type: "array",
      validation: (Rule) => Rule.required().min(1),
      of: [
        {
          type: "block",
          styles: [
            { title: "Paragraph", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Subheading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
        },
        { type: "image", options: { hotspot: true }, fields: imageFields },
        {
          name: "blogCode",
          title: "Code block",
          type: "object",
          fields: [
            { name: "language", title: "Language", type: "string" },
            { name: "code", title: "Code", type: "text", rows: 12, validation: (Rule) => Rule.required() },
          ],
        },
      ],
    },
  ],
  orderings: [{ name: "newest", title: "Newest first", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", subtitle: "category", media: "cover" },
    prepare({ title, subtitle, media }) {
      return { title, subtitle: blogCategories.find(({ value }) => value === subtitle)?.title, media };
    },
  },
};
