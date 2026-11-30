import app from '../hono/hono';
import result from '../model/result';
import userContext from '../security/user-context';
import passkeyService from '../service/passkey-service';

app.get('/passkey/list', async (c) => {
	const list = await passkeyService.list(c, userContext.getUserId(c));
	return c.json(result.ok(list));
});

app.post('/passkey/register/options', async (c) => {
	const data = await passkeyService.registerOptions(c, userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.post('/passkey/register/verify', async (c) => {
	const data = await passkeyService.registerVerify(c, await c.req.json(), userContext.getUserId(c));
	return c.json(result.ok(data));
});

app.delete('/passkey/delete', async (c) => {
	const passkeyId = c.req.query('passkeyId');
	await passkeyService.remove(c, passkeyId, userContext.getUserId(c));
	return c.json(result.ok());
});

app.post('/passkey/login/options', async (c) => {
	let body = {};
	try {
		body = await c.req.json();
	} catch {
		body = {};
	}
	const data = await passkeyService.loginOptions(c, body);
	return c.json(result.ok(data));
});

app.post('/passkey/login/verify', async (c) => {
	const token = await passkeyService.loginVerify(c, await c.req.json());
	return c.json(result.ok({ token }));
});
