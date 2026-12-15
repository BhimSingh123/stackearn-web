export function getOpenApiSpec(baseUrl: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'StackEarn IT Solutions CMS, CRM & Admin API',
      version: '1.0.0',
      description:
        'Versioned REST API powering StackEarn Public Website, Admin Dashboard, Leads CRM, RBAC, SEO, Media Uploads, and Gemini AI configuration.',
    },
    servers: [{ url: `${baseUrl}/api/v1`, description: 'Primary API v1' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    paths: {
      '/health': {
        get: {
          summary: 'API & Database health check',
          responses: { '200': { description: 'Healthy service status' } },
        },
      },
      '/auth/bootstrap-status': {
        get: {
          summary: 'Check whether initial Super Admin account needs to be claimed',
          responses: { '200': { description: 'Bootstrap status' } },
        },
      },
      '/auth/bootstrap': {
        post: {
          summary: 'One-time Super Admin setup when no admin user exists yet',
          responses: { '201': { description: 'Super Admin created & signed in' } },
        },
      },
      '/auth/login': {
        post: {
          summary: 'Authenticate Admin user and return JWT + HttpOnly session',
          responses: { '200': { description: 'Authenticated session' } },
        },
      },
      '/auth/logout': {
        post: {
          summary: 'Invalidate active session and clear cookie',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Signed out' } },
        },
      },
      '/leads/public': {
        post: {
          summary: 'Submit public enquiry form with CAPTCHA/Turnstile verification',
          responses: { '201': { description: 'Lead stored in database & admin notified' } },
        },
      },
      '/leads': {
        get: {
          summary: 'Search, filter, paginate, or export CSV of CRM leads',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Paginated lead list or CSV' } },
        },
        post: {
          summary: 'Create manual lead from Admin CRM',
          security: [{ bearerAuth: [] }],
          responses: { '201': { description: 'Lead created' } },
        },
      },
      '/leads/{id}': {
        get: {
          summary: 'Get lead details, notes, and activity timeline',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Lead detail record' } },
        },
        patch: {
          summary: 'Update lead status, assignment, follow-up, or add internal note',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Updated lead' } },
        },
        delete: {
          summary: 'Delete a lead record',
          security: [{ bearerAuth: [] }],
          responses: { '200': { description: 'Lead removed' } },
        },
      },
      '/projects': {
        get: { summary: 'List projects (published publicly or all for authorized admins)' },
        post: { summary: 'Create portfolio project', security: [{ bearerAuth: [] }] },
      },
      '/services': {
        get: { summary: 'List services' },
        post: { summary: 'Create service', security: [{ bearerAuth: [] }] },
      },
      '/industries': {
        get: { summary: 'List industries' },
        post: { summary: 'Create industry', security: [{ bearerAuth: [] }] },
      },
      '/pages': {
        get: { summary: 'List CMS pages (Home, About Us, Website Dev, Contact, etc.)' },
        post: { summary: 'Create or update CMS page', security: [{ bearerAuth: [] }] },
      },
      '/blogs': {
        get: { summary: 'List blog articles' },
        post: { summary: 'Create blog article', security: [{ bearerAuth: [] }] },
      },
      '/team': {
        get: { summary: 'List team members' },
        post: { summary: 'Add team member', security: [{ bearerAuth: [] }] },
      },
      '/testimonials': {
        get: { summary: 'List client testimonials' },
        post: { summary: 'Add testimonial', security: [{ bearerAuth: [] }] },
      },
      '/media': {
        get: { summary: 'List media library assets', security: [{ bearerAuth: [] }] },
        post: { summary: 'Upload image/document/video asset', security: [{ bearerAuth: [] }] },
      },
      '/featured-app': {
        get: { summary: 'Get Featured App configuration (Beego Live)' },
        put: { summary: 'Update Featured App configuration', security: [{ bearerAuth: [] }] },
      },
      '/footer': {
        get: { summary: 'Get footer links & configuration' },
        put: { summary: 'Update footer configuration', security: [{ bearerAuth: [] }] },
      },
      '/navigation': {
        get: { summary: 'Get header navigation configuration' },
        put: { summary: 'Update header navigation configuration', security: [{ bearerAuth: [] }] },
      },
      '/popups': {
        get: { summary: 'Get homepage promotional popup settings' },
        put: { summary: 'Update popup settings', security: [{ bearerAuth: [] }] },
      },
      '/settings': {
        get: { summary: 'Get global site, email, forms & security settings', security: [{ bearerAuth: [] }] },
        put: { summary: 'Update global site, email, forms & security settings', security: [{ bearerAuth: [] }] },
      },
      '/seo': {
        get: { summary: 'Get SEO settings & URL redirects' },
        put: { summary: 'Update SEO defaults or manage redirects', security: [{ bearerAuth: [] }] },
      },
      '/analytics': {
        get: { summary: 'Get real-time DB KPIs & analytics charts by date range', security: [{ bearerAuth: [] }] },
      },
      '/analytics/track': {
        post: { summary: 'Track public page view or WhatsApp/CTA event' },
      },
      '/ai': {
        get: { summary: 'Get Gemini AI settings and usage/error logs', security: [{ bearerAuth: [] }] },
        put: { summary: 'Update Gemini AI settings', security: [{ bearerAuth: [] }] },
        post: { summary: 'Test live Gemini connection', security: [{ bearerAuth: [] }] },
      },
      '/users': {
        get: { summary: 'List admin users', security: [{ bearerAuth: [] }] },
        post: { summary: 'Create admin user', security: [{ bearerAuth: [] }] },
      },
      '/roles': {
        get: { summary: 'List RBAC roles & permissions', security: [{ bearerAuth: [] }] },
        post: { summary: 'Create custom role', security: [{ bearerAuth: [] }] },
      },
      '/audit-logs': {
        get: { summary: 'View security & CMS audit logs', security: [{ bearerAuth: [] }] },
      },
      '/notifications/stream': {
        get: { summary: 'Server-Sent Events real-time stream for admin lead alerts', security: [{ bearerAuth: [] }] },
      },
    },
  };
}
