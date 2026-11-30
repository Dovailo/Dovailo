import app from '../hono/hono';
import result from '../model/result';
import totpService from '../service/totp-service';
import userContext from '../security/user-context';

app.get('/2fa/status', async (c) => {
	const data = await totpService.getStatus(c, userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.post('/2fa/setup', async (c) => {
	const data = await totpService.setup(c, userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.post('/2fa/enable', async (c) => {
	const data = await totpService.enable(c, await c.req.json(), userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.post('/2fa/disable', async (c) => {
	const data = await totpService.disable(c, await c.req.json(), userContext.getUserId(c));
	return c.json(result.ok(data));
});
