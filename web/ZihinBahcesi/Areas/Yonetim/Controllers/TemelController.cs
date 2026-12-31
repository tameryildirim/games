using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ZihinBahcesi.Areas.Yonetim.Controllers;

[Area("Yonetim"), Authorize]
public abstract class TemelController : Controller { }
